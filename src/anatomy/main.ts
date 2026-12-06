// Anatomical air brake model: standalone page (anatomy/air-brakes.html), running its own air model.
import '../design/tek.css';
import { createAirAnatomy } from './viewer';

const app = createAirAnatomy(document.getElementById('app')!);
(window as unknown as { __an: typeof app }).__an = app;
