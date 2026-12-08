// Progressive enhancement of the imported Divi markup. Every page works without it; this adds motion and widgets.
// Order matters: counters and carousels tag elements before reveal() starts observing.
import { initCounters } from './counters';
import { initCarousels } from './carousel';
import { initSectionNav } from './section-nav';
import { initTabs } from './tabs';
import { initReveal } from './reveal';
import { initExtras } from './extras';

initCounters();
initCarousels();
initSectionNav();
initTabs();
initReveal();
initExtras();
