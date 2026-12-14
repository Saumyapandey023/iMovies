require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');

const moviesData = [
  {
    title: 'Shershaah',
    genre: 'Bollywood • Biography / War',
    duration: '2h 15m',
    price: 260,
    poster: 'https://upload.wikimedia.org/wikipedia/en/9/91/Shershaah_film_poster.jpg',
    showtimes: ['11:15 AM', '03:00 PM', '07:30 PM', '10:15 PM'],
  },
  {
    title: 'Yeh Jawaani Hai Deewani',
    genre: 'Bollywood • Romance / Drama',
    duration: '2h 40m',
    price: 250,
    poster: 'https://upload.wikimedia.org/wikipedia/en/1/15/Yeh_Jawaani_Hai_Deewani_poster.jpg',
    showtimes: ['10:45 AM', '02:30 PM', '06:45 PM', '09:45 PM'],
  },
  {
    title: 'Dhurandhar: The Revenge',
    genre: 'Bollywood • New Release • Action',
    duration: '2h 38m',
    price: 320,
    poster: 'https://upload.wikimedia.org/wikipedia/en/e/e5/Dhurandhar_film_poster.jpg',
    showtimes: ['10:00 AM', '01:45 PM', '06:00 PM', '09:30 PM'],
  },
  {
    title: 'Ramayana: Part 1',
    genre: 'Bollywood • New Release • Epic',
    duration: '2h 55m',
    price: 350,
    poster: 'https://upload.wikimedia.org/wikipedia/en/4/4e/Ramayana_%282026_film%29_poster.jpg',
    showtimes: ['10:30 AM', '02:15 PM', '06:30 PM', '10:00 PM'],
  },
  {
    title: 'King',
    genre: 'Bollywood • New Release • Thriller',
    duration: '2h 28m',
    price: 310,
    poster: 'https://upload.wikimedia.org/wikipedia/en/8/8b/King_%282026_film%29_poster.jpg',
    showtimes: ['11:30 AM', '03:15 PM', '07:00 PM', '10:15 PM'],
  },
  {
    title: 'Love & War',
    genre: 'Bollywood • New Release • Drama',
    duration: '2h 42m',
    price: 300,
    poster: 'https://upload.wikimedia.org/wikipedia/en/1/1e/Love_%26_War_%28film%29_poster.jpg',
    showtimes: ['12:00 PM', '04:00 PM', '08:00 PM'],
  },
  {
    title: 'Border 2',
    genre: 'Bollywood • New Release • War',
    duration: '2h 45m',
    price: 290,
    poster: 'https://upload.wikimedia.org/wikipedia/en/9/96/Border_2_poster.jpg',
    showtimes: ['11:00 AM', '03:00 PM', '07:15 PM', '10:30 PM'],
  },
  {
    title: 'Alpha',
    genre: 'Bollywood • New Release • Spy Action',
    duration: '2h 20m',
    price: 280,
    poster: 'https://upload.wikimedia.org/wikipedia/en/2/2d/Alpha_%282025_Indian_film%29_poster.jpg',
    showtimes: ['11:45 AM', '03:30 PM', '07:45 PM'],
  },
  {
    title: 'Toxic',
    genre: 'Bollywood • New Release • Crime Action',
    duration: '2h 32m',
    price: 300,
    poster: 'https://upload.wikimedia.org/wikipedia/en/5/59/Toxic_A_Fairy_Tale_for_Grown-Ups_poster.jpg',
    showtimes: ['12:15 PM', '04:15 PM', '08:30 PM'],
  },
  {
    title: 'Stree 2',
    genre: 'Bollywood • Horror / Comedy',
    duration: '2h 29m',
    price: 240,
    poster: 'https://upload.wikimedia.org/wikipedia/en/a/a1/Stree_2_poster.jpg',
    showtimes: ['11:00 AM', '02:45 PM', '06:30 PM', '09:45 PM'],
  },
  {
    title: 'Chhaava',
    genre: 'Bollywood • Historical / Action',
    duration: '2h 41m',
    price: 280,
    poster: 'https://upload.wikimedia.org/wikipedia/en/7/71/Chhaava_film_poster.jpg',
    showtimes: ['10:30 AM', '02:00 PM', '06:15 PM', '09:30 PM'],
  },
  {
    title: 'Jawan',
    genre: 'Bollywood • Action / Thriller',
    duration: '2h 49m',
    price: 270,
    poster: 'https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg',
    showtimes: ['11:00 AM', '03:00 PM', '07:00 PM', '10:30 PM'],
  },
  {
    title: 'Pathaan',
    genre: 'Bollywood • Spy / Action',
    duration: '2h 26m',
    price: 260,
    poster: 'https://upload.wikimedia.org/wikipedia/en/c/c3/Pathaan_film_poster.jpg',
    showtimes: ['12:00 PM', '04:00 PM', '08:15 PM'],
  },
  {
    title: '12th Fail',
    genre: 'Bollywood • Biographical Drama',
    duration: '2h 27m',
    price: 220,
    poster: 'https://upload.wikimedia.org/wikipedia/en/f/f4/12th_Fail_poster.jpg',
    showtimes: ['10:15 AM', '01:45 PM', '05:30 PM', '09:00 PM'],
  },
  {
    title: 'Zindagi Na Milegi Dobara',
    genre: 'Bollywood • Adventure / Comedy',
    duration: '2h 35m',
    price: 240,
    poster: 'https://upload.wikimedia.org/wikipedia/en/1/17/Zindagi_Na_Milegi_Dobara.jpg',
    showtimes: ['11:30 AM', '03:30 PM', '07:30 PM'],
  },
  {
    title: '3 Idiots',
    genre: 'Bollywood • Comedy / Drama',
    duration: '2h 50m',
    price: 230,
    poster: 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg',
    showtimes: ['10:45 AM', '02:30 PM', '06:45 PM'],
  },
  {
    title: 'Avengers: Doomsday',
    genre: 'Hollywood • New Release • Sci-Fi',
    duration: '2h 48m',
    price: 360,
    poster: 'https://upload.wikimedia.org/wikipedia/en/8/87/Avengers_Doomsday_logo.jpg',
    showtimes: ['10:00 AM', '01:45 PM', '05:30 PM', '09:15 PM'],
  },
  {
    title: 'Spider-Man: Brand New Day',
    genre: 'Hollywood • New Release • Action',
    duration: '2h 24m',
    price: 330,
    poster: 'https://upload.wikimedia.org/wikipedia/en/7/75/Spider-Man_Brand_New_Day_logo.jpg',
    showtimes: ['11:15 AM', '02:45 PM', '06:30 PM', '10:00 PM'],
  },
  {
    title: 'The Odyssey',
    genre: 'Hollywood • New Release • Adventure',
    duration: '2h 52m',
    price: 350,
    poster: 'https://upload.wikimedia.org/wikipedia/en/2/26/The_Odyssey_%282026_film%29_poster.jpg',
    showtimes: ['10:30 AM', '02:30 PM', '06:45 PM', '10:15 PM'],
  },
  {
    title: 'Dune: Part Two',
    genre: 'Hollywood • Sci-Fi / Adventure',
    duration: '2h 46m',
    price: 320,
    poster: 'https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpg',
    showtimes: ['11:00 AM', '03:00 PM', '07:15 PM'],
  },
  {
    title: 'Oppenheimer',
    genre: 'Hollywood • Biography / Thriller',
    duration: '3h 00m',
    price: 310,
    poster: 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg',
    showtimes: ['12:00 PM', '04:15 PM', '08:30 PM'],
  },
  {
    title: 'Top Gun: Maverick',
    genre: 'Hollywood • Action / Drama',
    duration: '2h 11m',
    price: 290,
    poster: 'https://upload.wikimedia.org/wikipedia/en/1/13/Top_Gun_Maverick_Poster.jpg',
    showtimes: ['11:30 AM', '03:15 PM', '07:00 PM', '10:00 PM'],
  },
  {
    title: 'Interstellar: Beyond Time',
    genre: 'Hollywood • Sci-Fi / Adventure',
    duration: '2h 49m',
    price: 300,
    poster: 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
    showtimes: ['10:30 AM', '02:15 PM', '06:30 PM', '10:00 PM'],
  },
  {
    title: 'Cyber City 2099',
    genre: 'Hollywood • Action / Thriller',
    duration: '2h 15m',
    price: 250,
    poster: 'https://upload.wikimedia.org/wikipedia/en/0/0b/Blade_Runner_2049_poster.png',
    showtimes: ['11:00 AM', '03:00 PM', '07:15 PM'],
  },
  {
    title: 'The Last Symphony',
    genre: 'Hollywood • Drama / Mystery',
    duration: '2h 05m',
    price: 220,
    poster: 'https://upload.wikimedia.org/wikipedia/en/1/19/Whiplash_poster.jpg',
    showtimes: ['12:00 PM', '04:30 PM', '08:45 PM'],
  },
];

async function seedMovies() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is missing in .env file');
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas...');

    for (const movie of moviesData) {
      await Movie.findOneAndUpdate(
        { title: movie.title },
        { $set: movie },
        { upsert: true, new: true }
      );
    }

    console.log(`Successfully seeded/updated ${moviesData.length} movies with movie thumbnails!`);
    process.exit(0);
  } catch (err) {
    console.error('Error seeding movies:', err.message);
    process.exit(1);
  }
}

seedMovies();