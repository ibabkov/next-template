import { relation } from 'koota';

/** Points from an item to the instanced set that draws it, and holds the item's slot in that set's mesh. */
export const InstanceOf = relation({ store: { index: 0 } });
