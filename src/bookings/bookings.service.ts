import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Showing } from '../showings/schemas/showing.schema';
import { Hall } from '../halls/schemas/hall.schema';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,

    @InjectModel(Hall.name)
    private readonly hallModel: Model<Hall>,
  ) {}

  private validateObjectId(id: string): void {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new BadRequestException(
        'Invalid ObjectId format',
      );
    }
  }

  // GET /bookings
  async findAll() {
    const showings = await this.showingModel
      .find({ 'bookings.0': { $exists: true } })
      .select('_id bookings')
      .lean()
      .exec();

    return showings.flatMap((showing: any) =>
      showing.bookings.map((booking: any) => ({
        id: booking._id.toString(),
        showingId: showing._id.toString(),
        seats: booking.seats,
        totalPrice: booking.totalPrice,
        createdAt: booking.createdAt,
      })),
    );
  }

  // POST /showings/:id/bookings
  async create(showingId: string, dto: CreateBookingDto) {
    this.validateObjectId(showingId);

    const showing = await this.showingModel
      .findById(showingId)
      .populate('hall', 'rows seatsPerRow')
      .exec();

    if (!showing) {
      throw new NotFoundException('Showing not found');
    }

    const hall = showing.hall as unknown as {
      rows: number;
      seatsPerRow: number;
    };

    // Перевірка повторів місць
    const uniqueSeats = new Set(
      dto.seats.map(
        (seat) => `${seat.row}:${seat.seat}`,
      ),
    );

    if (uniqueSeats.size !== dto.seats.length) {
      throw new BadRequestException(
        'Duplicate seats in booking',
      );
    }

    // Перевірка меж залу
    for (const seat of dto.seats) {
      if (
        seat.row > hall.rows ||
        seat.seat > hall.seatsPerRow
      ) {
        throw new BadRequestException(
          `Seat ${seat.row}:${seat.seat} does not exist in this hall`,
        );
      }
    }

    const bookingId = new Types.ObjectId();

    const totalPrice = dto.seats.length * showing.price;

    const booking = {
      _id: bookingId,
      seats: dto.seats,
      totalPrice,
      createdAt: new Date(),
    };

    // Усі місця повинні бути вільними
    const filter = {
      _id: new Types.ObjectId(showingId),
      $and: dto.seats.map((seat) => ({
        seats: {
          $elemMatch: {
            row: seat.row,
            seat: seat.seat,
            bookingId: null,
          },
        },
      })),
    };

    // Одне атомарне оновлення документа
    const update = {
      $set: {
        'seats.$[target].bookingId': bookingId,
      },
      $push: {
        bookings: booking,
      },
    };

    const options = {
      arrayFilters: [
        {
          $or: dto.seats.map((seat) => ({
            'target.row': seat.row,
            'target.seat': seat.seat,
          })),
        },
      ],
    };

    const result = await this.showingModel.updateOne(
      filter,
      update,
      options,
    );

    if (result.matchedCount === 0) {
      throw new ConflictException(
        'One or more seats are already booked',
      );
    }

    return {
      id: bookingId.toString(),
      seats: dto.seats,
      totalPrice,
      createdAt: booking.createdAt,
    };
  }

  // GET /showings/:id/bookings
  async findByShowing(showingId: string) {
    this.validateObjectId(showingId);

    const showing = await this.showingModel
      .findById(showingId)
      .select('bookings')
      .exec();

    if (!showing) {
      throw new NotFoundException('Showing not found');
    }

    return showing.bookings.map((booking: any) => ({
      id: booking._id.toString(),
      seats: booking.seats,
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
    }));
  }

  // DELETE /bookings/:id
  async remove(bookingId: string): Promise<void> {
    this.validateObjectId(bookingId);

    const objectId = new Types.ObjectId(bookingId);

    const result = await this.showingModel.updateOne(
      { 'bookings._id': objectId },
      {
        $set: {
          'seats.$[target].bookingId': null,
        },
        $pull: {
          bookings: { _id: objectId },
        },
      },
      {
        arrayFilters: [
          { 'target.bookingId': objectId },
        ],
      },
    );

    if (result.matchedCount === 0) {
      throw new NotFoundException('Booking not found');
    }
  }
}