import { trait } from 'koota';

/**
 * The entity is a set that one instanced mesh draws. It also carries the kind tag of its items, such as IsTorus,
 * and each item points at it with InstanceOf.
 */
export const IsInstances = trait();
