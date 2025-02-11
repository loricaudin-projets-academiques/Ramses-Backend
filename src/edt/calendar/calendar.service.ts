import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { Component, parse } from 'ical.js';

@Injectable()
export class CalendarService {
  async fetchICSFile(url: string): Promise<any[]> {
    const { data } = await axios.get(url); // Récupère le fichier ICS
    const events = this.parseICS(data);
    return this.assignEventColors(events);
  }

  parseICS(icsData: string): any[] {
    const jcalData = parse(icsData); // Utilise la fonction `parse`
    const comp = new Component(jcalData); // Crée un composant ICAL
    const vevents = comp.getAllSubcomponents('vevent');
    const events: any[] = [];

    vevents.forEach((vevent) => {
      const start = vevent.getFirstPropertyValue('dtstart')?.toJSDate();
      const end = vevent.getFirstPropertyValue('dtend')?.toJSDate();
      const summary = vevent.getFirstPropertyValue('summary') || 'No title';
      const location = vevent.getFirstPropertyValue('location') || 'No location';
      const description = vevent.getFirstPropertyValue('description') || 'No description';
      const cleanDescription = this.extractDescription(description);

      events.push({
        title: summary,
        start: start?.toISOString(),
        end: end?.toISOString(),
        location,
        description: cleanDescription,
      });
    });

    return events;
  }

  extractDescription(description: string): string {
    const index = description.indexOf('(');
    if (index !== -1) {
      return description.substring(0, index).trim(); // Couper la chaîne jusqu'à la première parenthèse
    }
    return description; // Si aucune parenthèse n'est trouvée, retourner la description entière
  }

  generateRandomColor(): string {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }

  assignEventColors(events: any[]): any[] {
    const colorCache: { [title: string]: string } = {};

    return events.map(event => {
      if (!colorCache[event.title]) {
        colorCache[event.title] = this.generateRandomColor();
      }

      return {
        ...event,
        backgroundColor: colorCache[event.title],
        borderColor: colorCache[event.title],
      };
    });
  }
}
