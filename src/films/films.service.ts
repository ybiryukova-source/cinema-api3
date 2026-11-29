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

  async create(dto: CreateFilmDto): Promise<FilmDocument> {
    const film = new this.filmModel(dto);
    return film.save();
  }

  async findAll(): Promise<FilmDocument[]> {
    return this.filmModel.find().exec();
  }

  async findOne(id: string): Promise<FilmDocument> {
    this.validateId(id);

    const film = await this.filmModel.findById(id).exec();

    if (!film) {
      throw new NotFoundException(`Фільм з id ${id} не знайдено`);
    }

    return film;
  }

  async update(
    id: string,
    dto: UpdateFilmDto,
  ): Promise<FilmDocument> {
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

    return film;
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