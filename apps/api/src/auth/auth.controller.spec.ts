import { BadRequestException } from '@nestjs/common';
import { existsSync, mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { AuthController } from './auth.controller';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

describe('AuthController', () => {
  describe('uploadAvatar', () => {
    const upload = (content: Buffer, updateAvatar: jest.Mock) => {
      const path = join(mkdtempSync(join(tmpdir(), 'avatar-')), 'new.png');
      writeFileSync(path, content);
      const controller = new AuthController({ updateAvatar } as never);
      const result = controller.uploadAvatar(
        { user: { userId: 'u1' } } as never,
        { path, filename: 'new.png' } as never,
      );
      return { path, result };
    };

    it('keeps the file once the avatar is saved', async () => {
      const { path, result } = upload(PNG, jest.fn().mockResolvedValue(null));
      await expect(result).resolves.toEqual({ avatarUrl: '/uploads/avatars/new.png' });
      expect(existsSync(path)).toBe(true);
    });

    it('refuses and deletes a file that only claims to be an image', async () => {
      const updateAvatar = jest.fn();
      const { path, result } = upload(Buffer.from('<script>alert(1)</script>'), updateAvatar);
      await expect(result).rejects.toBeInstanceOf(BadRequestException);
      expect(updateAvatar).not.toHaveBeenCalled();
      expect(existsSync(path)).toBe(false);
    });

    it('deletes the file when the avatar cannot be saved', async () => {
      const { path, result } = upload(PNG, jest.fn().mockRejectedValue(new Error('db down')));
      await expect(result).rejects.toThrow('db down');
      expect(existsSync(path)).toBe(false);
    });
  });
});
