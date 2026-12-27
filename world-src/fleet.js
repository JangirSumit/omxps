import { C } from "./kit.js";
import * as V from "./vehicles.js";
/* Each vehicle type is built once, when first needed, then copied. */
const make = {
  box: () => V.boxTruck(C.rust, C.teal), cont: () => V.containerTruck(C.rust), blue: () => V.containerTruck(0x4d6a86), empty: () => V.containerTruck(null), tarp: () => V.openTruck("tarp", C.red), drums: () => V.openTruck("drums"), open: () => V.openTruck(null, C.blue),
  lcv: V.lcv, low: () => V.lowbed(), tractor: () => V.heavyTractor(C.red), car: () => V.car(0x55708c), car2: () => V.car(0xd8c6a0),
}, made = {};
export const get = (n) => (made[n] ??= make[n]());
export const take = (n) => V.twin(get(n));
