import { Test, TestingModule } from '@nestjs/testing';
import { CloudinaryService } from './cloudinary.service';
import { v2 as cloudinary } from 'cloudinary';
import { Writable } from 'stream';

// Mock do cloudinary uploader
jest.mock('cloudinary', () => ({
  v2: {
    uploader: {
      upload_stream: jest.fn(),
      destroy: jest.fn(),
    },
    config: jest.fn(),
  },
}));

describe('CloudinaryService', () => {
  let service: CloudinaryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CloudinaryService],
    }).compile();

    service = module.get<CloudinaryService>(CloudinaryService);
  });

  describe('uploadImage', () => {
    it('should upload image and return url and public_id', async () => {
      const buffer = Buffer.from('test-buffer');
      const mockUrl = 'https://res.cloudinary.com/demo/image/upload/v123/sample.jpg';
      const mockPublicId = 'enterprise/sample';

      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((options, callback) => {
        // Cria um Writable stream simulado
        const writableStream = new Writable({
          write(chunk, encoding, callback) {
            // Simula escrita bem-sucedida
            callback();
          },
        });

        // Simula sucesso da chamada assíncrona
        process.nextTick(() => callback(null, {
          secure_url: mockUrl,
          public_id: mockPublicId,
        }));

        return writableStream;
      });

      const result = await service.uploadImage(buffer);

      expect(cloudinary.uploader.upload_stream).toHaveBeenCalledWith(
        { folder: 'enterprise' },
        expect.any(Function),
      );

      expect(result).toEqual({
        url: mockUrl,
        public_id: mockPublicId,
      });
    });

    it('should reject if upload fails', async () => {
      const buffer = Buffer.from('test-buffer');

      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((options, callback) => {
        const writableStream = new Writable({
          write(chunk, encoding, callback) {
            callback();
          },
        });

        process.nextTick(() => callback(new Error('Upload failed'), null));

        return writableStream;
      });

      await expect(service.uploadImage(buffer)).rejects.toThrow('Upload failed');
    });
  });

  describe('deleteImage', () => {
    it('should call cloudinary.uploader.destroy with public_id', async () => {
      const publicId = 'enterprise/sample';

      (cloudinary.uploader.destroy as jest.Mock).mockResolvedValue({ result: 'ok' });

      await service.deleteImage(publicId);

      expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(publicId);
    });
  });
});
