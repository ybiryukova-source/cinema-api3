import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ShowingDocument = HydratedDocument<Showing>;

@Schema({ _id: false })
export class Seat {
  @Prop({ required: true, min: 1 })
  row: number;

  @Prop({ required: true, min: 1 })
  seat: number;

  @Prop({
    type: Types.ObjectId,
    default: null,
  })
  bookingId: Types.ObjectId | null;
}

export const SeatSchema = SchemaFactory.createForClass(Seat);

@Schema({ _id: false })
export class BookingSeat {
  @Prop({ required: true, min: 1 })
  row: number;

  @Prop({ required: true, min: 1 })
  seat: number;
}

export const BookingSeatSchema =
  SchemaFactory.createForClass(BookingSeat);

@Schema({ timestamps: false })
export class Booking {
  _id: Types.ObjectId;

  @Prop({ type: [BookingSeatSchema], required: true })
  seats: BookingSeat[];

  @Prop({ required: true, min: 1 })
  totalPrice: number;

  @Prop({ required: true, default: Date.now })
  createdAt: Date;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

@Schema({ timestamps: true })
export class Showing {
  @Prop({
    type: Types.ObjectId,
    ref: 'Film',
    required: true,
  })
  film: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Hall',
    required: true,
  })
  hall: Types.ObjectId;

  @Prop({ required: true })
  startsAt: Date;

  @Prop({ required: true, min: 1 })
  price: number;

  @Prop({ type: [SeatSchema], default: [] })
  seats: Seat[];

  @Prop({ type: [BookingSchema], default: [] })
  bookings: Booking[];
}

export const ShowingSchema = SchemaFactory.createForClass(Showing);