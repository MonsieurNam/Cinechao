import '@testing-library/jest-dom';

// ✅ Patch cho TextEncoder nếu bị thiếu
import { TextEncoder, TextDecoder } from 'util';

Object.assign(global, {
  TextEncoder,
  TextDecoder,
});

