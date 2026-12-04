import type { Category, CategoryPack } from './types';

import { shuffle } from './catalog';

export const PACKS: CategoryPack[] = [
  {
    id: 'general',
    name: 'General',
    description: 'The classic table: animals, countries, movies, brands.',
    categories: [
      { id: 'animal', label: 'Animals' },
      { id: 'country', label: 'Countries' },
      { id: 'food', label: 'Foods' },
      { id: 'movie', label: 'Movies' },
      { id: 'city', label: 'Cities' },
      { id: 'person', label: 'Famous people' },
      { id: 'brand', label: 'Brands' },
      { id: 'job', label: 'Occupations' },
    ],
  },
  {
    id: 'kids',
    name: 'Kids',
    description: 'Softer prompts for family game night.',
    categories: [
      { id: 'animal', label: 'Animals' },
      { id: 'color', label: 'Colors' },
      { id: 'food', label: 'Foods' },
      { id: 'toy', label: 'Toys' },
      { id: 'hero', label: 'Superheroes' },
      { id: 'cartoon', label: 'Cartoons' },
      { id: 'school', label: 'School supplies' },
      { id: 'icecream', label: 'Ice cream flavors' },
    ],
  },
  {
    id: 'industry',
    name: 'Industry',
    description: 'Office and tech table talk.',
    categories: [
      { id: 'language', label: 'Programming languages' },
      { id: 'startup', label: 'Startups / products' },
      { id: 'tool', label: 'Software tools' },
      { id: 'jobtitle', label: 'Job titles' },
      { id: 'officesnack', label: 'Office snacks' },
      { id: 'mascot', label: 'Tech mascots' },
      { id: 'gadget', label: 'Gadgets' },
      { id: 'company', label: 'Companies' },
    ],
  },
  {
    id: 'custom',
    name: 'House rules',
    description: 'Quirky prompts that play more like a party.',
    categories: [
      { id: 'picnic', label: 'Never bring to a picnic' },
      { id: 'band', label: 'Terrible band name' },
      { id: 'couch', label: 'Found under the couch' },
      { id: 'excuse', label: 'Excuse for being late' },
      { id: 'superpower', label: 'Useless superpower' },
      { id: 'villain', label: 'Villain name' },
    ],
  },
];

export const WORD_BANK: Record<string, string[]> = {
  animal: ['Aardvark', 'Alpaca', 'Bear', 'Cat', 'Dolphin', 'Elephant', 'Fox', 'Giraffe', 'Hawk', 'Iguana', 'Jaguar', 'Koala', 'Lemur', 'Moose', 'Otter', 'Panda', 'Rabbit', 'Seal', 'Tiger', 'Wolf'],
  country: ['Argentina', 'Belgium', 'Canada', 'Denmark', 'Egypt', 'France', 'Germany', 'Hungary', 'Iceland', 'Japan', 'Kenya', 'Laos', 'Mexico', 'Norway', 'Peru', 'Spain', 'Thailand', 'Wales'],
  food: ['Apple', 'Bagel', 'Cheddar', 'Dumpling', 'Eggplant', 'Fajita', 'Gnocchi', 'Hummus', 'Jalapeno', 'Kale', 'Lasagna', 'Mango', 'Naan', 'Oatmeal', 'Pasta', 'Ramen', 'Sushi', 'Taco', 'Waffle'],
  movie: ['Amelie', 'Batman', 'Casablanca', 'Dune', 'Elf', 'Fargo', 'Gladiator', 'Heat', 'Inception', 'Jaws', 'Knives Out', 'Moonlight', 'Parasite', 'Rocky', 'Scream', 'Titanic', 'Whiplash'],
  city: ['Athens', 'Berlin', 'Cairo', 'Dublin', 'Edinburgh', 'Florence', 'Geneva', 'Helsinki', 'Istanbul', 'Kyoto', 'Lisbon', 'Madrid', 'Oslo', 'Paris', 'Rome', 'Seoul', 'Tokyo', 'Vienna'],
  person: ['Adele', 'Beyonce', 'Coppola', 'Darwin', 'Einstein', 'Fellini', 'Gaga', 'Hitchcock', 'Ibsen', 'Jagger', 'Kahlo', 'Mozart', 'Neruda', 'Obama', 'Picasso', 'Rihanna', 'Thoreau', 'Warhol'],
  brand: ['Adidas', 'BMW', 'Canon', 'Dyson', 'Ferrari', 'Google', 'Honda', 'Ikea', 'Kodak', 'Lego', 'Nike', 'Omega', 'Patagonia', 'Rolex', 'Sony', 'Tesla', 'Uniqlo'],
  job: ['Actor', 'Baker', 'Chef', 'Dentist', 'Editor', 'Farmer', 'Gardener', 'Historian', 'Judge', 'Lawyer', 'Nurse', 'Painter', 'Pilot', 'Reporter', 'Teacher', 'Writer'],
  color: ['Amber', 'Burgundy', 'Cerulean', 'Emerald', 'Fuchsia', 'Gold', 'Indigo', 'Jade', 'Lavender', 'Magenta', 'Navy', 'Ochre', 'Pearl', 'Rose', 'Teal'],
  toy: ['Action figure', 'Blocks', 'Doll', 'Frisbee', 'Kite', 'Lego', 'Marbles', 'Puzzle', 'Robot', 'Slinky', 'Teddy', 'Yo-yo'],
  hero: ['Aquaman', 'Batman', 'Cyclops', 'Daredevil', 'Elektra', 'Flash', 'Gambit', 'Hulk', 'Iron Man', 'Robin', 'Spiderman', 'Thor', 'Wolverine'],
  cartoon: ['Arthur', 'Bluey', 'Courage', 'Dora', 'Futurama', 'Garfield', 'Hey Arnold', 'Inspector Gadget', 'Pokemon', 'Recess', 'Scooby-Doo', 'Tom and Jerry'],
  school: ['Backpack', 'Crayon', 'Desk', 'Eraser', 'Folder', 'Glue', 'Highlighter', 'Notebook', 'Pencil', 'Ruler', 'Stapler'],
  icecream: ['Butter pecan', 'Chocolate', 'Cookie dough', 'Fudge', 'Green tea', 'Hazelnut', 'Mint chip', 'Pistachio', 'Rocky road', 'Strawberry', 'Vanilla'],
  language: ['Assembly', 'Bash', 'C', 'Dart', 'Elixir', 'Fortran', 'Go', 'Haskell', 'Java', 'Kotlin', 'Lua', 'Python', 'Rust', 'Swift', 'TypeScript'],
  startup: ['Airbnb', 'Dropbox', 'Figma', 'Github', 'Notion', 'OpenAI', 'Pinterest', 'Slack', 'Stripe', 'Twitch', 'Uber'],
  tool: ['Asana', 'Blender', 'Docker', 'Excel', 'Figma', 'Github', 'Jira', 'Notion', 'Photoshop', 'Slack', 'Terminal', 'VS Code'],
  jobtitle: ['Analyst', 'Designer', 'Engineer', 'Founder', 'Intern', 'Manager', 'PM', 'Recruiter', 'SRE', 'Staff engineer'],
  officesnack: ['Almonds', 'Chips', 'Donuts', 'Espresso', 'Fruit', 'Granola', 'Hummus', 'Jerky', 'Popcorn', 'Pretzels'],
  mascot: ['Android', 'Clippy', 'Dino', 'Firefox', 'Gopher', 'Tux', 'Octocat'],
  gadget: ['Airpods', 'Camera', 'Drone', 'Earbuds', 'Fitbit', 'Keyboard', 'Laptop', 'Monitor', 'Phone', 'Router', 'Tablet'],
  company: ['Adobe', 'Apple', 'Costco', 'Disney', 'FedEx', 'Google', 'Honda', 'Ikea', 'Netflix', 'Nike', 'Spotify', 'Tesla'],
  picnic: ['Ants', 'Bees', 'Chainsaw', 'Fireworks', 'Gavel', 'Ice sculpture', 'Ketchup fountain', 'Live lobster', 'Piano', 'Wasps'],
  band: ['Angry Otters', 'Butter Knife', 'Dusty Llamas', 'Feral Tax', 'Gilded Moths', 'Neon Soup', 'Quiet Thunder', 'Sad Trombone'],
  couch: ['Button', 'Coin', 'Crayon', 'Earring', 'Gum', 'Hair tie', 'Lego', 'Remote', 'Sock', 'Popcorn'],
  excuse: ['Alien abduction', 'Broken elevator', 'Cat locked me in', 'Flat tire', 'Golden retriever emergency', 'Lost keys', 'Traffic'],
  superpower: ['Always slightly damp', 'Can summon pigeons', 'Detects lukewarm soup', 'Invisible to waiters', 'Knows every jingle', 'Talks to printers'],
  villain: ['Captain Clutter', 'Dr. Deadline', 'Frostbite', 'Lord Lint', 'Professor Static', 'The Procrastinator', 'Shadow Tab'],
};

export function categoriesFromPacks(packIds: string[]): Category[] {
  const selected = packIds.length > 0 ? packIds : ['general'];
  const seen = new Set<string>();
  const list: Category[] = [];

  for (const packId of selected) {
    const pack = PACKS.find((item) => item.id === packId);
    if (!pack) continue;
    for (const category of pack.categories) {
      if (seen.has(category.id)) continue;
      seen.add(category.id);
      list.push(category);
    }
  }

  return shuffle(list).slice(0, 8);
}

export function packSummary(packIds: string[]): string {
  const names = PACKS.filter((pack) => packIds.includes(pack.id)).map((pack) => pack.name);
  return names.join(' · ') || 'General';
}
