import { Controller, Get, Post, Body } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';

@Controller()
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  async getPlans() {
    return this.subscriptionsService.getPlans();
  }

  @Get('subscriptions/current')
  async getCurrentSubscription(@Body() body: { tenantId: string }) {
    return this.subscriptionsService.getCurrentSubscription(body.tenantId);
  }

  @Post('subscriptions/subscribe')
  async subscribe(@Body() body: { tenantId: string; planId: string }) {
    return this.subscriptionsService.subscribe(body.tenantId, body.planId);
  }

  @Post('subscriptions/cancel')
  async cancel(@Body() body: { tenantId: string }) {
    return this.subscriptionsService.cancel(body.tenantId);
  }

  @Post('subscriptions/change-plan')
  async changePlan(@Body() body: { tenantId: string; newPlanId: string }) {
    return this.subscriptionsService.changePlan(body.tenantId, body.newPlanId);
  }

  @Post('subscriptions/check-limits')
  async checkLimits(@Body() body: { tenantId: string }) {
    return this.subscriptionsService.checkSubscriptionLimits(body.tenantId);
  }
}
