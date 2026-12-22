import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideSparkles,
  lucideCheckCircle2,
  lucideShieldCheck,
  lucideStore,
} from '@ng-icons/lucide';
import { CarouselPlugins } from '../../spartan/public/carrousel';

@Component({
  imports: [RouterLink, HlmButtonImports, NgIcon, CarouselPlugins],
  providers: [
    provideIcons({
      lucideArrowRight,
      lucideSparkles,
      lucideCheckCircle2,
      lucideShieldCheck,
      lucideStore,
    }),
  ],
  selector: 'app-banniere',
  styleUrl: './banniere.css',
  templateUrl: './banniere.html',
})
export class Banniere {}
