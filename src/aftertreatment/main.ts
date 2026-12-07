// Aftertreatment model: stand-alone page (anatomy/aftertreatment.html), running its own engine duties.
import '../design/tek.css';
import { createAftertreatment } from './viewer';

const app = createAftertreatment(document.getElementById('app')!);
(window as unknown as { __at: typeof app }).__at = app;
