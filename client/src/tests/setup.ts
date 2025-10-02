import '@testing-library/jest-dom';

// Mock для File API
global.File = class File {
  name: string;
  size: number;
  type: string;
  lastModified: number;

  constructor(
    fileBits: BlobPart[],
    fileName: string,
    options?: FilePropertyBag
  ) {
    this.name = fileName;
    this.size = fileBits.reduce((acc, bit) => acc + (bit as string).length, 0);
    this.type = options?.type || '';
    this.lastModified = options?.lastModified || Date.now();
  }
} as any;

// Mock для URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock для localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock as any;

// Mock для window.confirm
global.confirm = jest.fn(() => true);

// Mock для console methods
global.console = {
  ...console,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
};
