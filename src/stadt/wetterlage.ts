/** Himmel und Wind über der Stadt. Alle Werte außer dem Wind gehen von 0 bis 1. */
type Szenenwetter = {
  /** Wie dicht die Wolken sind. Unter 0,3 ist der Himmel frei, ab 0,8 geschlossen. */
  decke: number;
  /** Wie grau und dunkel das Licht wird. */
  grau: number;
  /** Windtempo in m/s. */
  wind: number;
};

/** Über allen Städten steht dasselbe Wetter: Hier geht es um den Strom, und den soll man gut sehen. */
export const schoenwetter: Szenenwetter = { decke: 0.43, grau: 0, wind: 6 };
