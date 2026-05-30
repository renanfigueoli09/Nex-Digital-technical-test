import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import * as XLSX from 'xlsx';
import { User } from '../users/user.model';
import { FilterTransactionDto } from './dto/filter-transaction.dto';
import { Transaction, TransactionStatus } from './transaction.model';

interface SpreadsheetRow {
  CPF: string;
  'Descrição da transação': string;
  'Data da transação': string;
  'Valor em pontos': string | number;
  Valor: string | number;
  Status: string;
}

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(
    @InjectModel(Transaction)
    private readonly transactionModel: typeof Transaction,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  async uploadSpreadsheet(fileBuffer: Buffer): Promise<{
    created: number;
    skipped: number;
    errors: string[];
  }> {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: SpreadsheetRow[] = XLSX.utils.sheet_to_json(sheet);

    if (!rows.length) {
      throw new BadRequestException('Spreadsheet is empty or has invalid format');
    }

    let created = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const row of rows) {
      try {
        const cpf = this.normalizeCpf(String(row['CPF'] ?? ''));
        const description = String(row['Descrição da transação'] ?? '').trim();
        const rawDate = String(row['Data da transação'] ?? '').trim();
        const rawPoints = row['Valor em pontos'];
        const rawAmount = row['Valor'];
        const rawStatus = String(row['Status'] ?? '').trim();

        if (!cpf || !description || !rawDate) {
          errors.push(`Row skipped: missing required fields (CPF: ${cpf})`);
          skipped++;
          continue;
        }

        const transactionDate = this.parseDate(rawDate);
        const pointsValue = this.parseNumber(rawPoints);
        const amount = this.parseAmount(rawAmount);
        const status = this.mapStatus(rawStatus);

        const user = await this.userModel.findOne({ where: { cpf } });

        await this.transactionModel.create({
          cpf,
          description,
          transactionDate,
          pointsValue,
          amount,
          status,
          userId: user?.id ?? null,
        });

        created++;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        errors.push(`Row error: ${message}`);
        skipped++;
      }
    }

    return { created, skipped, errors };
  }

  async findAll(filters: FilterTransactionDto) {
    const where: any = {};
    const page = Number(filters.page ?? 1);
    const limit = Number(filters.limit ?? 20);
    const offset = (page - 1) * limit;

    if (filters.cpf) {
      where.cpf = { [Op.like]: `%${this.normalizeCpf(filters.cpf)}%` };
    }
    if (filters.description) {
      where.description = { [Op.like]: `%${filters.description}%` };
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.startDate || filters.endDate) {
      where.transactionDate = {};
      if (filters.startDate) where.transactionDate[Op.gte] = filters.startDate;
      if (filters.endDate) where.transactionDate[Op.lte] = filters.endDate;
    }
    if (filters.minAmount || filters.maxAmount) {
      where.amount = {};
      if (filters.minAmount) where.amount[Op.gte] = Number(filters.minAmount);
      if (filters.maxAmount) where.amount[Op.lte] = Number(filters.maxAmount);
    }

    const { count, rows } = await this.transactionModel.findAndCountAll({
      where,
      include: [{ model: User, attributes: ['id', 'name', 'email', 'cpf'] }],
      order: [['transactionDate', 'DESC']],
      limit,
      offset,
    });

    return {
      data: rows,
      total: count,
      page,
      lastPage: Math.ceil(count / limit),
    };
  }

  async findByUser(userId: number, filters: FilterTransactionDto) {
    const where: any = { userId };
    const page = Number(filters.page ?? 1);
    const limit = Number(filters.limit ?? 20);
    const offset = (page - 1) * limit;

    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.startDate || filters.endDate) {
      where.transactionDate = {};
      if (filters.startDate) where.transactionDate[Op.gte] = filters.startDate;
      if (filters.endDate) where.transactionDate[Op.lte] = filters.endDate;
    }

    const { count, rows } = await this.transactionModel.findAndCountAll({
      where,
      order: [['transactionDate', 'DESC']],
      limit,
      offset,
    });

    return {
      data: rows,
      total: count,
      page,
      lastPage: Math.ceil(count / limit),
    };
  }

  async getWallet(userId: number) {
    const user = await this.userModel.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'cpf'],
    });

    const result = await this.transactionModel.findAll({
      where: {
        userId,
        status: TransactionStatus.APPROVED,
      },
      attributes: ['pointsValue'],
    });

    const totalPoints = result.reduce((sum, t) => sum + t.pointsValue, 0);

    return {
      user,
      totalApprovedPoints: totalPoints,
    };
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private normalizeCpf(cpf: string): string {
    return cpf.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  private parseDate(raw: string): string {
    // Accepts dd-mm-yyyy, dd/mm/yyyy, or Excel serial number
    if (/^\d+$/.test(raw)) {
      const date = XLSX.SSF.parse_date_code(Number(raw));
      return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }
    const parts = raw.split(/[-/]/);
    if (parts.length === 3) {
      const [d, m, y] = parts;
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    throw new Error(`Invalid date format: ${raw}`);
  }

  private parseNumber(raw: string | number): number {
    if (typeof raw === 'number') return raw;
    return Number(String(raw).replace(/\./g, '').replace(',', '.')) || 0;
  }

  private parseAmount(raw: string | number): number {
    if (typeof raw === 'number') return raw;
    // Handles "10.000,00" → 10000.00
    return Number(String(raw).replace(/\./g, '').replace(',', '.')) || 0;
  }

  private mapStatus(raw: string): TransactionStatus {
    const map: Record<string, TransactionStatus> = {
      aprovado: TransactionStatus.APPROVED,
      reprovado: TransactionStatus.REJECTED,
      'em avaliação': TransactionStatus.PENDING,
      'em avaliacao': TransactionStatus.PENDING,
    };
    const normalized = raw.toLowerCase().trim();
    const status = map[normalized];
    if (!status) {
      throw new Error(`Unknown status: ${raw}`);
    }
    return status;
  }
}
