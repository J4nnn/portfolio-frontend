import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface Project {
  title: string;
  description: string;
  tags: string[];
  url?: string;
}

@Component({
  selector: 'app-projects',
  imports: [MatCardModule, MatChipsModule, MatButtonModule, MatIconModule],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  projects: Project[] = [
    {
      title: 'Portfolio',
      description: 'This very site. Built with Angular 21 and Angular Material.',
      tags: ['Angular', 'TypeScript', 'SCSS'],
    },
    {
      title: 'Project 2',
      description: 'A short description of what this project does and the problem it solves.',
      tags: ['Tag 1', 'Tag 2'],
    },
    {
      title: 'Project 3',
      description: 'A short description of what this project does and the problem it solves.',
      tags: ['Tag 1', 'Tag 2'],
    },
  ];
}
