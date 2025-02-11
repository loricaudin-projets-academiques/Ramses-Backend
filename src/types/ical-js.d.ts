declare module 'ical.js' {
    export class Component {
      constructor(jcal: any);
      getAllSubcomponents(name: string): any[];
    }
  
    export class Time {
      toJSDate(): Date;
    }
  
    export class Property {
      getFirstValue(): any;
    }
  
    export class VEvent {
      getFirstPropertyValue(name: string): any;
    }
  
    export function parse(ics: string): any;
  }
  