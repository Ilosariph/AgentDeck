import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { linuxForeignSerialPorts } from '../esp32-serial-vendors.js';

function fakeTty(root: string, name: string, vid: string, pid: string): void {
  const usb = join(root, 'devices', name);
  mkdirSync(join(usb, `${name}:1.0`), { recursive: true });
  writeFileSync(join(usb, 'idVendor'), `${vid}\n`);
  writeFileSync(join(usb, 'idProduct'), `${pid}\n`);
  mkdirSync(join(root, 'tty', name), { recursive: true });
  symlinkSync(join(usb, `${name}:1.0`), join(root, 'tty', name, 'device'));
}

describe('linuxForeignSerialPorts', () => {
  it('flags known non-AgentDeck Espressif devices only', () => {
    const root = mkdtempSync(join(tmpdir(), 'agentdeck-tty-'));
    fakeTty(root, 'ttyACM0', '303a', '1001');
    fakeTty(root, 'ttyACM1', '303a', '82F2');
    const foreign = linuxForeignSerialPorts(['/dev/ttyACM0', '/dev/ttyACM1', '/dev/ttyACM9'], join(root, 'tty'));
    expect([...foreign]).toEqual(['/dev/ttyACM1']);
  });
});
