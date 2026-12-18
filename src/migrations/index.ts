import * as migration_20261122_230318 from './20261122_230318';
import * as migration_20261130_012920_content_and_mail from './20261130_012920_content_and_mail';

import * as mailQuota from './20261130_020000_mail_quota';
import * as migration_20261203_170057_private_media_storage from './20261203_170057_private_media_storage';

import * as apartmentArea from './20261218_110000_apartment_area';

export const migrations = [
  {
    up: migration_20261122_230318.up,
    down: migration_20261122_230318.down,
    name: '20261122_230318',
  },
  {
    up: migration_20261130_012920_content_and_mail.up,
    down: migration_20261130_012920_content_and_mail.down,
    name: '20261130_012920_content_and_mail'
  },
  { up: mailQuota.up, down: mailQuota.down, name: '20261130_020000_mail_quota' },
  {
    up: migration_20261203_170057_private_media_storage.up,
    down: migration_20261203_170057_private_media_storage.down,
    name: '20261203_170057_private_media_storage'
  },
  { up: apartmentArea.up, down: apartmentArea.down, name: '20261218_110000_apartment_area' },
];
