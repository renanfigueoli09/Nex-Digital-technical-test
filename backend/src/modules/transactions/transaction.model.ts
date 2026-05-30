import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { User } from '../users/user.model';

export enum TransactionStatus {
  APPROVED = 'Aprovado',
  REJECTED = 'Reprovado',
  PENDING = 'Em avaliação',
}

@Table({ tableName: 'transactions' })
export class Transaction extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({ type: DataType.STRING(14), allowNull: false })
  cpf: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  description: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  transactionDate: Date;

  @Column({ type: DataType.INTEGER, allowNull: false })
  pointsValue: number;

  @Column({ type: DataType.DECIMAL(15, 2), allowNull: false })
  amount: number;

  @Column({
    type: DataType.ENUM(...Object.values(TransactionStatus)),
    allowNull: false,
  })
  status: TransactionStatus;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  userId: number;

  @BelongsTo(() => User)
  user: User;
}
