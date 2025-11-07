// Instituto AMATE - API Routes
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireRole } from "./replitAuth";
import { db } from "./db";
import { 
  pets, 
  memberships, 
  benefits, 
  benefitRules,
  partners,
  partnerPrices,
  appointments,
  orders,
  usageLedger,
  chatMessages,
  type InsertPet,
  type InsertMembership,
  type InsertBenefit,
  type InsertBenefitRule,
  type InsertPartner,
  type InsertPartnerPrice,
  type InsertAppointment,
  type InsertOrder,
  type InsertChatMessage,
} from "@shared/schema";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
import { randomBytes } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth from blueprint
  await setupAuth(app);

  // ========================================================================
  // AUTH ROUTES (From Replit Auth blueprint)
  // ========================================================================
  
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ========================================================================
  // PETS ROUTES
  // ========================================================================

  app.get('/api/pets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userPets = await db
        .select()
        .from(pets)
        .where(eq(pets.userId, userId))
        .orderBy(desc(pets.createdAt));
      res.json(userPets);
    } catch (error) {
      console.error("Error fetching pets:", error);
      res.status(500).json({ message: "Failed to fetch pets" });
    }
  });

  app.post('/api/pets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const petData: InsertPet = { ...req.body, userId };
      
      const [newPet] = await db.insert(pets).values(petData).returning();
      res.status(201).json(newPet);
    } catch (error) {
      console.error("Error creating pet:", error);
      res.status(500).json({ message: "Failed to create pet" });
    }
  });

  // ========================================================================
  // MEMBERSHIP ROUTES
  // ========================================================================

  app.get('/api/membership', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [membership] = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, userId));
      res.json(membership || null);
    } catch (error) {
      console.error("Error fetching membership:", error);
      res.status(500).json({ message: "Failed to fetch membership" });
    }
  });

  app.post('/api/membership', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const membershipData: InsertMembership = { 
        ...req.body, 
        userId,
        status: 'pending', // Will be activated after Stripe payment
      };
      
      const [newMembership] = await db
        .insert(memberships)
        .values(membershipData)
        .returning();
      res.status(201).json(newMembership);
    } catch (error) {
      console.error("Error creating membership:", error);
      res.status(500).json({ message: "Failed to create membership" });
    }
  });

  // ========================================================================
  // BENEFITS ROUTES
  // ========================================================================

  app.get('/api/benefits', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get all active benefits with their rules
      const allBenefits = await db
        .select({
          id: benefits.id,
          name: benefits.name,
          slug: benefits.slug,
          description: benefits.description,
          category: benefits.category,
          iconName: benefits.iconName,
          isActive: benefits.isActive,
          rule: benefitRules,
        })
        .from(benefits)
        .leftJoin(benefitRules, eq(benefits.id, benefitRules.benefitId))
        .where(eq(benefits.isActive, true));

      // Get user's usage for each benefit (current month)
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const usageData = await db
        .select({
          benefitId: usageLedger.benefitId,
          count: sql<number>`count(*)::int`,
        })
        .from(usageLedger)
        .where(
          and(
            eq(usageLedger.userId, userId),
            gte(usageLedger.date, startOfMonth)
          )
        )
        .groupBy(usageLedger.benefitId);

      // Combine benefits with usage
      const benefitsWithUsage = allBenefits.map((benefit) => {
        const usage = usageData.find((u) => u.benefitId === benefit.id);
        return {
          ...benefit,
          usage: {
            current: usage?.count || 0,
            limit: benefit.rule?.monthlyLimit || 0,
          },
        };
      });

      res.json(benefitsWithUsage);
    } catch (error) {
      console.error("Error fetching benefits:", error);
      res.status(500).json({ message: "Failed to fetch benefits" });
    }
  });

  // ========================================================================
  // PARTNERS ROUTES (public list, admin-only creation)
  // ========================================================================

  app.get('/api/partners', async (req, res) => {
    try {
      const { type } = req.query;
      let query = db.select().from(partners).where(eq(partners.status, 'active'));
      
      if (type) {
        query = query.where(eq(partners.partnerType, type as string));
      }

      const activePartners = await query;
      res.json(activePartners);
    } catch (error) {
      console.error("Error fetching partners:", error);
      res.status(500).json({ message: "Failed to fetch partners" });
    }
  });

  // ADMIN ONLY - Create partner
  app.post('/api/partners', isAuthenticated, requireRole('admin', 'operator'), async (req, res) => {
    try {
      const partnerData: InsertPartner = req.body;
      const [newPartner] = await db.insert(partners).values(partnerData).returning();
      res.status(201).json(newPartner);
    } catch (error) {
      console.error("Error creating partner:", error);
      res.status(500).json({ message: "Failed to create partner" });
    }
  });

  // ========================================================================
  // APPOINTMENTS ROUTES
  // ========================================================================

  app.post('/api/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const checkinCode = randomBytes(16).toString('hex');
      
      const appointmentData: InsertAppointment = {
        ...req.body,
        userId,
        checkinCode,
        status: 'pending',
      };

      const [newAppointment] = await db.insert(appointments).values(appointmentData).returning();
      res.status(201).json(newAppointment);
    } catch (error) {
      console.error("Error creating appointment:", error);
      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  app.get('/api/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAppointments = await db
        .select()
        .from(appointments)
        .where(eq(appointments.userId, userId))
        .orderBy(desc(appointments.appointmentDate));
      res.json(userAppointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  // ========================================================================
  // ORDERS ROUTES
  // ========================================================================

  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orderData: InsertOrder = {
        ...req.body,
        userId,
        status: 'pending',
      };

      const [newOrder] = await db.insert(orders).values(orderData).returning();
      res.status(201).json(newOrder);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt));
      res.json(userOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // ========================================================================
  // USAGE LEDGER ROUTES
  // ========================================================================

  app.get('/api/ledger', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userLedger = await db
        .select()
        .from(usageLedger)
        .where(eq(usageLedger.userId, userId))
        .orderBy(desc(usageLedger.date))
        .limit(50);
      res.json(userLedger);
    } catch (error) {
      console.error("Error fetching ledger:", error);
      res.status(500).json({ message: "Failed to fetch ledger" });
    }
  });

  // ========================================================================
  // ADMIN ROUTES (all protected with admin/operator role)
  // ========================================================================

  // ADMIN ONLY - Get statistics
  app.get('/api/admin/stats', isAuthenticated, requireRole('admin', 'operator'), async (req, res) => {
    try {
      const [activeMembersResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(memberships)
        .where(eq(memberships.status, 'active'));

      const [activePartnersResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(partners)
        .where(eq(partners.status, 'active'));

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [todayAppointmentsResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(appointments)
        .where(
          and(
            gte(appointments.appointmentDate, today),
            lte(appointments.appointmentDate, tomorrow)
          )
        );

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const [revenueResult] = await db
        .select({ total: sql<string>`COALESCE(SUM(monthly_price), 0)::text` })
        .from(memberships)
        .where(
          and(
            eq(memberships.status, 'active'),
            gte(memberships.startDate, startOfMonth)
          )
        );

      res.json({
        activeMembers: activeMembersResult.count,
        activePartners: activePartnersResult.count,
        todayAppointments: todayAppointmentsResult.count,
        monthlyRevenue: revenueResult.total || '0',
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // ========================================================================
  // PARTNER ROUTES (all protected with partner role)
  // ========================================================================

  // PARTNER ONLY - Get partner statistics
  app.get('/api/partner/stats', isAuthenticated, requireRole('partner'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get partner record
      const [partner] = await db
        .select()
        .from(partners)
        .where(eq(partners.userId, userId));

      if (!partner) {
        return res.status(404).json({ message: "Partner not found" });
      }

      // Today's appointments count
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [todayResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(appointments)
        .where(
          and(
            eq(appointments.partnerId, partner.id),
            gte(appointments.appointmentDate, today),
            lte(appointments.appointmentDate, tomorrow)
          )
        );

      // Monthly earnings
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const [earningsResult] = await db
        .select({ total: sql<string>`COALESCE(SUM(amate_price), 0)::text` })
        .from(appointments)
        .where(
          and(
            eq(appointments.partnerId, partner.id),
            eq(appointments.status, 'completed'),
            gte(appointments.appointmentDate, startOfMonth)
          )
        );

      // Total unique members served
      const [membersResult] = await db
        .select({ count: sql<number>`count(DISTINCT user_id)::int` })
        .from(appointments)
        .where(eq(appointments.partnerId, partner.id));

      res.json({
        todayAppointments: todayResult.count,
        monthlyEarnings: earningsResult.total || '0',
        totalMembers: membersResult.count,
      });
    } catch (error) {
      console.error("Error fetching partner stats:", error);
      res.status(500).json({ message: "Failed to fetch partner stats" });
    }
  });

  // PARTNER ONLY - Get today's appointments
  app.get('/api/partner/appointments/today', isAuthenticated, requireRole('partner'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const [partner] = await db
        .select()
        .from(partners)
        .where(eq(partners.userId, userId));

      if (!partner) {
        return res.status(404).json({ message: "Partner not found" });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayAppointments = await db
        .select({
          id: appointments.id,
          appointmentDate: appointments.appointmentDate,
          status: appointments.status,
          serviceName: appointments.serviceName,
          serviceType: appointments.serviceType,
          petName: pets.name,
        })
        .from(appointments)
        .leftJoin(pets, eq(appointments.petId, pets.id))
        .where(
          and(
            eq(appointments.partnerId, partner.id),
            gte(appointments.appointmentDate, today),
            lte(appointments.appointmentDate, tomorrow)
          )
        )
        .orderBy(appointments.appointmentDate);

      res.json(todayAppointments);
    } catch (error) {
      console.error("Error fetching today's appointments:", error);
      res.status(500).json({ message: "Failed to fetch today's appointments" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
