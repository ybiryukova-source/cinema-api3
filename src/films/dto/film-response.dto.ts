import { ApiProperty } from '@nestjs/swagger';

export class FilmResponseDto {
  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901234',
    description: 'Унікальний ідентифікатор фільму',
  })
  id: string;

  @ApiProperty({ example: 'Interstellar' })
  title: string;

  @ApiProperty({ example: 169 })
  durationMinutes: number;

  @ApiProperty({ example: 2014 })
  releaseYear: number;

  @ApiProperty({ example: '2026-11-29T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-29T12:00:00.000Z' })
  updatedAt: Date;
}