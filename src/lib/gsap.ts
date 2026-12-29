import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function registerGsap(): void {
  if (registered) return;
  gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);
  registered = true;
}

export { Flip, gsap, ScrollTrigger, useGSAP };
