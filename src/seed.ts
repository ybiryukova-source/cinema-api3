import 'dotenv/config';
import mongoose, { Types } from 'mongoose';

import {
  Film,
  FilmSchema,
} from './films/schemas/film.schema';

import {
  Hall,
  HallSchema,
} from './halls/schemas/hall.schema';

import {
  Showing,
  ShowingSchema,
} from './showings/schemas/showing.schema';

async function seed() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in .env');
  }

  await mongoose.connect(uri);

  console.log('Connected to MongoDB');

  const FilmModel =
    mongoose.models.Film ||
    mongoose.model(Film.name, FilmSchema);

  const HallModel =
    mongoose.models.Hall ||
    mongoose.model(Hall.name, HallSchema);

  const ShowingModel =
    mongoose.models.Showing ||
    mongoose.model(Showing.name, ShowingSchema);

  const filmData = [
    {
      title: 'Interstellar',
      durationMinutes: 169,
      releaseYear: 2014,
    },
    {
      title: 'Inception',
      durationMinutes: 148,
      releaseYear: 2010,
    },
  ];

  const films = [];

  for (const data of filmData) {
    const film = await FilmModel.findOneAndUpdate(
      { title: data.title },
      { $set: data },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    films.push(film);
  }

  const hallData = [
    {
      name: 'Hall 1',
      rows: 5,
      seatsPerRow: 8,
    },
    {
      name: 'Hall 2',
      rows: 4,
      seatsPerRow: 10,
    },
  ];

  const halls = [];

  for (const data of hallData) {
    const hall = await HallModel.findOneAndUpdate(
      { name: data.name },
      { $set: data },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    halls.push(hall);
  }

  const showingData = [
    {
      film: films[0]._id,
      hall: halls[0]._id,
      startsAt: new Date('2027-01-10T15:00:00.000Z'),
      price: 12500,
    },
    {
      film: films[1]._id,
      hall: halls[1]._id,
      startsAt: new Date('2027-01-11T17:00:00.000Z'),
      price: 15000,
    },
    {
      film: films[0]._id,
      hall: halls[1]._id,
      startsAt: new Date('2027-01-12T19:00:00.000Z'),
      price: 13000,
    },
    {
      film: films[1]._id,
      hall: halls[0]._id,
      startsAt: new Date('2027-01-13T20:00:00.000Z'),
      price: 14000,
    },
  ];

  const showings = [];

  for (const data of showingData) {
    const existing = await ShowingModel.findOne({
      film: data.film,
      hall: data.hall,
      startsAt: data.startsAt,
    });

    if (existing) {
      showings.push(existing);
      continue;
    }

    const hall = halls.find(
      (item) => item._id.toString() === data.hall.toString(),
    );

    const seats = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (
        let seat = 1;
        seat <= hall.seatsPerRow;
        seat++
      ) {
        seats.push({
          row,
          seat,
          bookingId: null,
        });
      }
    }

    const showing = await ShowingModel.create({
      ...data,
      seats,
      bookings: [],
    });

    showings.push(showing);
  }

  const firstShowing = await ShowingModel.findById(
    showings[0]._id,
  );

  if (firstShowing && firstShowing.bookings.length === 0) {
    const bookingId = new Types.ObjectId();

    await ShowingModel.updateOne(
      {
        _id: firstShowing._id,
        $and: [
          {
            seats: {
              $elemMatch: {
                row: 1,
                seat: 1,
                bookingId: null,
              },
            },
          },
        ],
      },
      {
        $set: {
          'seats.$[target].bookingId': bookingId,
        },
        $push: {
          bookings: {
            _id: bookingId,
            seats: [{ row: 1, seat: 1 }],
            totalPrice: firstShowing.price,
            createdAt: new Date(),
          },
        },
      },
      {
        arrayFilters: [
          {
            'target.row': 1,
            'target.seat': 1,
          },
        ],
      },
    );
  }

  console.log('Seed completed successfully!');
  console.log(`Films: ${films.length}`);
  console.log(`Halls: ${halls.length}`);
  console.log(`Showings: ${showings.length}`);
  console.log('Bookings: at least 1');

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.disconnect();
  process.exit(1);
});