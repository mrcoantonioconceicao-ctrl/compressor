// Entry point exclusivo para o bundle IIFE: garante que apenas window.CompressorWidget seja exposto.
import { CompressorWidgetAPI } from './index';

if (typeof window !== 'undefined') {
  window.CompressorWidget = CompressorWidgetAPI;
}
