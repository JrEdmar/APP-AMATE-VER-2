import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  timestamp,
  integer,
  decimal,
  jsonb,
  index,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================================================
// CORE TABLES (Replit Auth + Sessions)
// ============================================================================

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Users table - Extended for Replit Auth with AMATE-specific fields
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // AMATE-specific fields
  role: varchar("role").notNull().default("member"), // member, partner, admin, operator, vet
  cpf: varchar("cpf").unique(),
  phone: varchar("phone"),
  status: varchar("status").notNull().default("active"), // active, suspended, cancelled
  // Stripe integration
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  pets: many(pets),
  membership: one(memberships),
  usageLedger: many(usageLedger),
  appointments: many(appointments),
  orders: many(orders),
}));

// ============================================================================
// PETS & MEMBERSHIPS
// ============================================================================

export const pets = pgTable("pets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  species: varchar("species").notNull(), // dog, cat
  breed: varchar("breed"),
  age: integer("age"),
  weight: decimal("weight", { precision: 5, scale: 2 }),
  gender: varchar("gender"), // male, female
  allergies: text("allergies"),
  imageUrl: varchar("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const petsRelations = relations(pets, ({ one, many }) => ({
  owner: one(users, {
    fields: [pets.userId],
    references: [users.id],
  }),
  appointments: many(appointments),
  usageLedger: many(usageLedger),
}));

export const memberships = pgTable("memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  planType: varchar("plan_type").notNull().default("basic"), // basic, family, senior
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull().default("29.90"),
  status: varchar("status").notNull().default("pending"), // active, pending, suspended, cancelled, grace_period
  startDate: timestamp("start_date").defaultNow(),
  renewalDate: timestamp("renewal_date"),
  graceEndDate: timestamp("grace_end_date"), // Period de carência - 15 days
  petCount: integer("pet_count").notNull().default(2), // Default: 2 pets included
  additionalPetFee: decimal("additional_pet_fee", { precision: 10, scale: 2 }).default("8.90"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const membershipsRelations = relations(memberships, ({ one }) => ({
  user: one(users, {
    fields: [memberships.userId],
    references: [users.id],
  }),
}));

// ============================================================================
// BENEFITS & RULES ENGINE
// ============================================================================

export const benefits = pgTable("benefits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  slug: varchar("slug").notNull().unique(),
  description: text("description"),
  category: varchar("category").notNull(), // consultation, exam, delivery, grooming, telehealth, etc
  iconName: varchar("icon_name"), // heroicon name for UI
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const benefitsRelations = relations(benefits, ({ one, many }) => ({
  rule: one(benefitRules),
  usageLedger: many(usageLedger),
}));

export const benefitRules = pgTable("benefit_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  benefitId: varchar("benefit_id").notNull().unique().references(() => benefits.id),
  // Limits
  monthlyLimit: integer("monthly_limit"), // e.g., 2 deliveries/month
  yearlyLimit: integer("yearly_limit"), // e.g., 1 dental cleaning/year
  semesterLimit: integer("semester_limit"), // e.g., 2 consultations/semester
  // Financial
  discountPercentage: integer("discount_percentage"), // e.g., 25% off
  coparticipation: decimal("coparticipation", { precision: 10, scale: 2 }), // e.g., R$ 120 for dental
  minimumOrderValue: decimal("minimum_order_value", { precision: 10, scale: 2 }), // e.g., R$ 79 for free delivery
  // Carência (Grace Period)
  gracePeriodDays: integer("grace_period_days").default(15), // 15 days for elective services, 0 for telehealth
  // Additional rules as JSON
  customRules: jsonb("custom_rules"), // For flexible rules like area restrictions, no-show policies
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const benefitRulesRelations = relations(benefitRules, ({ one }) => ({
  benefit: one(benefits, {
    fields: [benefitRules.benefitId],
    references: [benefits.id],
  }),
}));

// ============================================================================
// USAGE TRACKING (LEDGER)
// ============================================================================

export const usageLedger = pgTable("usage_ledger", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  petId: varchar("pet_id").references(() => pets.id),
  benefitId: varchar("benefit_id").notNull().references(() => benefits.id),
  partnerId: varchar("partner_id").references(() => partners.id),
  date: timestamp("date").defaultNow(),
  value: decimal("value", { precision: 10, scale: 2 }),
  status: varchar("status").notNull().default("completed"), // completed, pending, cancelled
  description: text("description"),
  metadata: jsonb("metadata"), // Additional data like appointment ID, order ID, etc
  createdAt: timestamp("created_at").defaultNow(),
});

export const usageLedgerRelations = relations(usageLedger, ({ one }) => ({
  user: one(users, {
    fields: [usageLedger.userId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [usageLedger.petId],
    references: [pets.id],
  }),
  benefit: one(benefits, {
    fields: [usageLedger.benefitId],
    references: [benefits.id],
  }),
  partner: one(partners, {
    fields: [usageLedger.partnerId],
    references: [partners.id],
  }),
}));

// ============================================================================
// PARTNERS & PRICING
// ============================================================================

export const partners = pgTable("partners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // Link to user account for portal access
  cnpj: varchar("cnpj").notNull().unique(),
  businessName: varchar("business_name").notNull(),
  tradeName: varchar("trade_name").notNull(),
  partnerType: varchar("partner_type").notNull(), // clinic, petshop, agro, lab, grooming
  email: varchar("email").notNull(),
  phone: varchar("phone").notNull(),
  // Address
  address: text("address"),
  city: varchar("city"),
  state: varchar("state"),
  zipCode: varchar("zip_code"),
  // Additional info
  crmv: varchar("crmv"), // Veterinary license number
  logoUrl: varchar("logo_url"),
  description: text("description"),
  status: varchar("status").notNull().default("pending"), // pending, active, suspended
  // Banking info for payments
  bankAccount: jsonb("bank_account"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const partnersRelations = relations(partners, ({ one, many }) => ({
  user: one(users, {
    fields: [partners.userId],
    references: [users.id],
  }),
  prices: many(partnerPrices),
  appointments: many(appointments),
  usageLedger: many(usageLedger),
}));

export const partnerPrices = pgTable("partner_prices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").notNull().references(() => partners.id),
  serviceType: varchar("service_type").notNull(), // consultation, exam_package, vaccine, grooming, etc
  serviceName: varchar("service_name").notNull(),
  regularPrice: decimal("regular_price", { precision: 10, scale: 2 }).notNull(),
  amatePrice: decimal("amate_price", { precision: 10, scale: 2 }).notNull(), // Discounted price for members
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const partnerPricesRelations = relations(partnerPrices, ({ one }) => ({
  partner: one(partners, {
    fields: [partnerPrices.partnerId],
    references: [partners.id],
  }),
}));

// ============================================================================
// APPOINTMENTS
// ============================================================================

export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  petId: varchar("pet_id").notNull().references(() => pets.id),
  partnerId: varchar("partner_id").notNull().references(() => partners.id),
  serviceType: varchar("service_type").notNull(),
  serviceName: varchar("service_name").notNull(),
  appointmentDate: timestamp("appointment_date").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, confirmed, completed, cancelled, no_show
  checkinCode: varchar("checkin_code").notNull().unique(), // QR code for check-in
  notes: text("notes"),
  amatePrice: decimal("amate_price", { precision: 10, scale: 2 }),
  noShowCount: integer("no_show_count").default(0), // Track no-shows for warnings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  user: one(users, {
    fields: [appointments.userId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [appointments.petId],
    references: [pets.id],
  }),
  partner: one(partners, {
    fields: [appointments.partnerId],
    references: [partners.id],
  }),
}));

// ============================================================================
// ORDERS (Food/Products Delivery)
// ============================================================================

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  items: jsonb("items").notNull(), // Array of {name, quantity, price}
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  shippingFee: decimal("shipping_fee", { precision: 10, scale: 2 }).default("0.00"),
  isFreeShipping: boolean("is_free_shipping").default(false),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryWindow: varchar("delivery_window"), // e.g., "Morning (8-12)", "Afternoon (13-18)"
  status: varchar("status").notNull().default("pending"), // pending, confirmed, in_transit, delivered, cancelled
  trackingCode: varchar("tracking_code"),
  deliveryProof: varchar("delivery_proof"), // URL to photo/signature
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  deliveredAt: timestamp("delivered_at"),
});

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

// ============================================================================
// TELEHEALTH (Chat Messages)
// ============================================================================

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  petId: varchar("pet_id").references(() => pets.id),
  sessionId: varchar("session_id").notNull(), // Group messages by session
  senderType: varchar("sender_type").notNull(), // member, vet
  message: text("message").notNull(),
  metadata: jsonb("metadata"), // For attachments, photos, etc
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [chatMessages.petId],
    references: [pets.id],
  }),
}));

// ============================================================================
// TYPE EXPORTS & ZOD SCHEMAS
// ============================================================================

// User types (for Replit Auth)
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Pet types
export const insertPetSchema = createInsertSchema(pets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPet = z.infer<typeof insertPetSchema>;
export type Pet = typeof pets.$inferSelect;

// Membership types
export const insertMembershipSchema = createInsertSchema(memberships).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMembership = z.infer<typeof insertMembershipSchema>;
export type Membership = typeof memberships.$inferSelect;

// Benefit types
export const insertBenefitSchema = createInsertSchema(benefits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBenefit = z.infer<typeof insertBenefitSchema>;
export type Benefit = typeof benefits.$inferSelect;

// Benefit Rules types
export const insertBenefitRuleSchema = createInsertSchema(benefitRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBenefitRule = z.infer<typeof insertBenefitRuleSchema>;
export type BenefitRule = typeof benefitRules.$inferSelect;

// Usage Ledger types
export const insertUsageLedgerSchema = createInsertSchema(usageLedger).omit({
  id: true,
  createdAt: true,
});
export type InsertUsageLedger = z.infer<typeof insertUsageLedgerSchema>;
export type UsageLedger = typeof usageLedger.$inferSelect;

// Partner types
export const insertPartnerSchema = createInsertSchema(partners).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type Partner = typeof partners.$inferSelect;

// Partner Prices types
export const insertPartnerPriceSchema = createInsertSchema(partnerPrices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPartnerPrice = z.infer<typeof insertPartnerPriceSchema>;
export type PartnerPrice = typeof partnerPrices.$inferSelect;

// Appointment types
export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  checkinCode: true, // Generated by backend
});
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;

// Order types
export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deliveredAt: true,
});
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Chat Message types
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
