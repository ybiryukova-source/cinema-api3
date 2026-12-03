import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { CreateShowingDto } from './dto/create-showing.dto';
import { ShowingResponseDto } from './dto/showing-response.dto';
import {
  FindShowingsQueryDto,
  ShowingSort,
} from './dto/find-showings-query.dto';

import { Showing } from './schemas/showing.schema';
import { Film } from '../films/schemas/film.schema';
import { Hall } from '../halls/schemas/hall.schema';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,

    @InjectModel(Film.name)
    private readonly filmModel: Model<Film>,

    @InjectModel(Hall.name)
    private readonly hallModel: Model<Hall>,
  ) {}

  private validateId(id: string): void {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new BadRequestException('Некоректний MongoDB ObjectId');
    }
  }

  async create(dto: CreateShowingDto): Promise<ShowingResponseDto> {
    const startsAt = new Date(dto.startsAt);

    if (startsAt <= new Date()) {
      throw new BadRequestException(
        'Дата початку сеансу повинна бути в майбутньому',
      );
    }

    this.validateId(dto.filmId);
    this.validateId(dto.hallId);

    const film = await this.filmModel.findById(dto.filmId).exec();

    if (!film) {
      throw new BadRequestException(
        `Фільм з id ${dto.filmId} не знайдено`,
      );
    }

    const hall = await this.hallModel.findById(dto.hallId).exec();

    if (!hall) {
      throw new BadRequestException(
        `Зал з id ${dto.hallId} не знайдено`,
      );
    }

    const seats = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({
          row,
          seat,
          bookingId: null,
        });
      }
    }

    const showing = new this.showingModel({
      film: film._id,
      hall: hall._id,
      startsAt,
      price: dto.price,
      seats,
      bookings: [],
    });

    const savedShowing = await showing.save();

    return {
      id: savedShowing._id.toString(),
      film: savedShowing.film.toString(),
      hall: savedShowing.hall.toString(),
      startsAt: savedShowing.startsAt,
      price: savedShowing.price,
      createdAt: savedShowing.get('createdAt') as Date,
      updatedAt: savedShowing.get('updatedAt') as Date,
    };
  }

  async findAll(query: FindShowingsQueryDto) {
    const {
      filmId,
      date,
      page = 1,
      limit = 20,
      sort = ShowingSort.ASC,
    } = query;

    const filter: Record<string, unknown> = {};

    if (filmId) {
      this.validateId(filmId);
      filter.film = new Types.ObjectId(filmId);
    }

    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);

      filter.startsAt = {
        $gte: start,
        $lt: end,
      };
    }

    const direction = sort === ShowingSort.ASC ? 1 : -1;
    const skip = (page - 1) * limit;

    const [showings, total] = await Promise.all([
      this.showingModel
        .find(filter)
        .select('-seats -bookings')
        .populate('film', 'title')
        .populate('hall', 'name')
        .sort({ startsAt: direction, _id: direction })
        .skip(skip)
        .limit(limit)
        .exec(),

      this.showingModel.countDocuments(filter).exec(),
    ]);

    const items = showings.map((showing) => {
      const item = showing.toObject() as unknown as {
        _id: Types.ObjectId;
        film: { title: string };
        hall: { name: string };
        startsAt: Date;
        price: number;
      };

      return {
        id: item._id.toString(),
        film: item.film.title,
        hall: item.hall.name,
        startsAt: item.startsAt,
        price: item.price,
      };
    });

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string) {
    this.validateId(id);

    const showing = await this.showingModel
      .findById(id)
      .select('-seats -bookings')
      .populate('film', 'title')
      .populate('hall', 'name')
      .exec();

    if (!showing) {
      throw new NotFoundException(`Сеанс з id ${id} не знайдено`);
    }

    const result = showing.toObject() as unknown as {
      _id: Types.ObjectId;
      film: { title: string };
      hall: { name: string };
      startsAt: Date;
      price: number;
    };

    return {
      id: result._id.toString(),
      film: result.film.title,
      hall: result.hall.name,
      startsAt: result.startsAt,
      price: result.price,
    };
  }

  async getSeats(id: string) {
    this.validateId(id);

    const showing = await this.showingModel.findById(id).exec();

    if (!showing) {
      throw new NotFoundException(`Сеанс з id ${id} не знайдено`);
    }

    return showing.seats.map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      isBooked: seat.bookingId !== null,
    }));
  }
}