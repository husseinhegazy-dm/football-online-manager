import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TeamDocument = Team & Document;

@Schema({ timestamps: true })
export class Team {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  userId: Types.ObjectId;

  @Prop({ required: true, default: 5000000 })
  budget: number;

  @Prop({ default: [] })
  playerIds: Types.ObjectId[];

  @Prop({ default: 'active' })
  status: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const TeamSchema = SchemaFactory.createForClass(Team);
