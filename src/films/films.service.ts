import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';

import { Film, FilmDocument } from './schemas/film.schema';
import { Showing } from '../showings/schemas/showing.schema';

@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name)
    private readonly filmModel: Model<Film>,

    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,
  ) {}

  private validateId(id: string): void {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new BadRequestException('Некоректний MongoDB ObjectId');
    }
  }

  private toResponseDto(film: FilmDocument): FilmResponseDto {
    const data = film.toObject() as unknown as {
      _id: Types.ObjectId;
      title: string;
      durationMinutes: number;
      releaseYear: number;
      createdAt: Date;
      updatedAt: Date;
    };

    return {
      id: data._id.toString(),
      title: data.title,
      durationMinutes: data.durationMinutes,
      releaseYear: data.releaseYear,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }

  async create(dto: CreateFilmDto): Promise<FilmResponseDto> {
    const film = await new this.filmModel(dto).save();

    return this.toResponseDto(film);
  }

  async findAll(): Promise<FilmResponseDto[]> {
    const films = await this.filmModel.find().exec();

    return films.map((film) => this.toResponseDto(film));
  }

  async findOne(id: string): Promise<FilmResponseDto> {
    this.validateId(id);

    const film = await this.filmModel.findById(id).exec();

    if (!film) {
      throw new NotFoundException(`Фільм з id ${id} не знайдено`);
    }

    return this.toResponseDto(film);
  }

  async update(
    id: string,
    dto: UpdateFilmDto,
  ): Promise<FilmResponseDto> {
    this.validateId(id);

    const film = await this.filmModel
      .findByIdAndUpdate(id, dto, {
        new: true,
        runValidators: true,
      })
      .exec();

    if (!film) {
      throw new NotFoundException(`Фільм з id ${id} не знайдено`);
    }

    return this.toResponseDto(film);
  }

  async remove(id: string): Promise<void> {
    this.validateId(id);

    const film = await this.filmModel.findById(id).exec();

    if (!film) {
      throw new NotFoundException(`Фільм з id ${id} не знайдено`);
    }

    const hasShowings = await this.showingModel.exists({
      film: new Types.ObjectId(id),
    });

    if (hasShowings) {
      throw new ConflictException(
        'Неможливо видалити фільм, оскільки для нього існують сеанси',
      );
    }

    await this.filmModel.findByIdAndDelete(id).exec();
  }
}