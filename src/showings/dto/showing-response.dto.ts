import { ApiProperty } from '@nestjs/swagger';

export class ShowingResponseDto {
  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901234',
    description: 'Унікальний ідентифікатор сеансу',
  })
  id: string;

  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901235',
    description: 'Ідентифікатор фільму',
  })
  film: string;

  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901236',
    description: 'Ідентифікатор залу',
  })
  hall: string;

  @ApiProperty({ example: '2027-01-15T18:00:00.000Z' })
  startsAt: Date;

  @ApiProperty({ example: 12500 })
  price: number;

  @ApiProperty({ example: '2026-11-29T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-29T12:00:00.000Z' })
  updatedAt: Date;
}