import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  async getPlans() {
    return this.prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
  }

  async getCurrentSubscription(tenantId: string) {
    return this.prisma.subscription.findFirst({
      where: { tenantId, status: { in: ['TRIAL', 'ACTIVE'] } },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async subscribe(tenantId: string, planId: string) {
    const existing = await this.prisma.subscription.findFirst({
      where: { tenantId, status: { in: ['TRIAL', 'ACTIVE'] } },
    });

    if (existing) {
      return this.changePlan(tenantId, planId);
    }

    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new BadRequestException('Plan not found');

    const now = new Date();
    const trialEnd = new Date(now);
    trialEnd.setDate(trialEnd.getDate() + 14);
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);

    return this.prisma.subscription.create({
      data: {
        tenantId,
        planId,
        status: 'TRIAL',
        startDate: now,
        endDate,
        trialEndDate: trialEnd,
      },
      include: { plan: true },
    });
  }

  async cancel(tenantId: string) {
    return this.prisma.subscription.updateMany({
      where: { tenantId, status: { in: ['TRIAL', 'ACTIVE'] } },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    });
  }

  async changePlan(tenantId: string, newPlanId: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { tenantId, status: { in: ['TRIAL', 'ACTIVE'] } },
    });

    if (!subscription) {
      throw new BadRequestException('No active subscription found');
    }

    return this.prisma.subscription.update({
      where: { id: subscription.id },
      data: { planId: newPlanId },
      include: { plan: true },
    });
  }

  async checkSubscriptionLimits(tenantId: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { tenantId, status: { in: ['TRIAL', 'ACTIVE'] } },
      include: { plan: true },
    });

    if (!subscription) return { allowed: false, reason: 'No active subscription' };

    const [propertyCount, roomCount] = await Promise.all([
      this.prisma.property.count({ where: { ...(tenantId ? { tenantId } : {}) } }),
      this.prisma.room.count({ where: { ...(tenantId ? { property: { tenantId } } : {}) } }),
    ]);

    return {
      allowed: propertyCount < subscription.plan.maxProperties && roomCount < subscription.plan.maxRooms,
      propertyCount,
      roomCount,
      maxProperties: subscription.plan.maxProperties,
      maxRooms: subscription.plan.maxRooms,
    };
  }
}
