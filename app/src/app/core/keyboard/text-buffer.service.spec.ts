import { describe, expect, it } from 'vitest';
import { TextBufferService } from './text-buffer.service';

describe('TextBufferService', () => {
  it('auto-capitalizes the first character then lowers subsequent characters', () => {
    const buf = new TextBufferService();
    buf.appendChar('h');
    buf.appendChar('i');
    expect(buf.text()).toBe('Hi');
    expect(buf.charCount()).toBe(2);
    expect(buf.wordCount()).toBe(1);
  });

  it('supports caps lock, space, backspace, deleteLastWord, and undo', () => {
    const buf = new TextBufferService();
    buf.toggleCapsLock();
    buf.appendChar('o');
    buf.appendChar('k');
    buf.space();
    buf.toggleCapsLock();
    buf.appendChar('g');
    buf.appendChar('o');
    expect(buf.text()).toBe('OK go');

    buf.backspace();
    expect(buf.text()).toBe('OK g');

    buf.deleteLastWord();
    expect(buf.text()).toBe('OK ');

    buf.undo();
    expect(buf.text()).toBe('OK g');
  });

  it('inserts quick phrases with clean spacing and clears cleanly', () => {
    const buf = new TextBufferService();
    buf.insertPhrase('Hello');
    buf.insertPhrase('world');
    expect(buf.text()).toBe('Hello world');
    expect(buf.wordCount()).toBe(2);

    buf.clear();
    expect(buf.text()).toBe('');
    expect(buf.isUpperCase()).toBe(true);
  });
});
