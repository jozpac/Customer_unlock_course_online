import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";

const customerFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  daysToUnlock: z.array(z.string()).min(1),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Customer form submission endpoint
  app.post("/api/customer-form", async (req, res) => {
    try {
      // Validate the request body
      const validatedData = customerFormSchema.parse(req.body);
      
      // Convert days to FIFS format
      const fifsFormattedDays = validatedData.daysToUnlock.map(day => {
        switch(day) {
          case "Day 1": return "FIFS_DAY_1";
          case "Day 2": return "FIFS_DAY_2";
          case "Day 3": return "FIFS_DAY_3";
          case "Day 4": return "FIFS_DAY_4";
          case "Day 5": return "FIFS_DAY_5";
          case "Day 6": return "FIFS_DAY_6";
          default: return day;
        }
      }).join(", ");
      
      console.log("Original days:", validatedData.daysToUnlock);
      console.log("Converted FIFS days:", fifsFormattedDays);
      
      // Add timestamp to the submission
      const submissionData = {
        name: validatedData.name,
        email: validatedData.email,
        daysToUnlock: fifsFormattedDays,
        timestamp: new Date().toISOString(),
      };

      // Try sending as form data which many webhooks prefer
      const formData = new URLSearchParams();
      formData.append('name', submissionData.name);
      formData.append('email', submissionData.email);
      formData.append('daysToUnlock', submissionData.daysToUnlock);
      formData.append('timestamp', submissionData.timestamp);
      
      console.log("Sending to Zapier webhook (form data):", Object.fromEntries(formData));
      
      const response = await fetch("https://hooks.zapier.com/hooks/catch/13275084/2vqm48v/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      console.log("Zapier webhook response status:", response.status);
      console.log("Zapier webhook response headers:", Object.fromEntries(response.headers.entries()));
      
      const responseText = await response.text();
      console.log("Zapier webhook response body:", responseText);

      if (!response.ok) {
        throw new Error(`Zapier webhook responded with status: ${response.status} - ${responseText}`);
      }

      res.status(200).json({ success: true, message: "Form submitted successfully" });
    } catch (error) {
      console.error("Customer form submission error:", error);
      
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Invalid form data", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to submit form" 
        });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
