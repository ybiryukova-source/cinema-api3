import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { CreateHallDto } from './dto/create-hall.dto';
import { Hall, HallDocument } from './schemas/hall.schema';
import { Showing } from '../showings/schemas/showing.schema';

export interface Seat {
  row: number;
  seat: number;
}

export interface HallWithSeats {
  _id: Types.ObjectId;
  name: string;
  rows: number;
  seatsPerRow: number;
  seats: Seat[];
  [key: string]: unknown;
}

@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name)
    private readonly hallModel: Model<Hall>,

    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,
  ) {}

  private validateId(id: string): void {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new BadRequestException('Некоректний MongoDB ObjectId');
    }
  }

  async create(dto: CreateHallDto): Promise<HallDocument> {
    try {
      const hall = new this.hallModel(dto);
      return await hall.save();
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          `Зал з назвою "${dto.name}" вже існує`,
        );
      }

      throw error;
    }
  }

  async findAll(): Promise<HallDocument[]> {
    return this.hallModel.find().exec();
  }

  async findOne(id: string): Promise<HallDocument> {
    this.validateId(id);

    const hall = await this.hallModel.findById(id).exec();

    if (!hall) {
      throw new NotFoundException(`Зал з id ${id} не знайдено`);
    }

    return hall;
  }

  getSeats(hall: Hall): Seat[] {
    const seats: Seat[] = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }

    return seats;
  }

  async findOneWithSeats(id: string): Promise<HallWithSeats> {
    const hall = await this.findOne(id);

    return {
      ...hall.toObject(),
      seats: this.getSeats(hall),
    };
  }

  async remove(id: string): Promise<void> {
    this.validateId(id);

    const hall = await this.hallModel.findById(id).exec();

    if (!hall) {
      throw new NotFoundException(`Зал з id ${id} не знайдено`);
    }

    const hasShowings = await this.showingModel.exists({
      hall: new Types.ObjectId(id),
    });

    if (hasShowings) {
      throw new ConflictException(
        'Неможливо видалити зал, оскільки для нього існують сеанси',
      );
    }

    await this.hallModel.findByIdAndDelete(id).exec();
  }
}