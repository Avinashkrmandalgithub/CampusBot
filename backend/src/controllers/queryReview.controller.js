import mongoose from "mongoose";
import ChatLog from "../models/ChatLog.model.js";
import FAQ from "../models/FAQ.model.js";

const handleError = (res, error) => {
  console.error("Query Review Error:", error.name);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: "Invalid input data",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      error: "Duplicate record",
    });
  }

  return res.status(500).json({
    success: false,
    error: "Unable to process query review",
  });
};

export const getPendingQueries = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 20),
    );

    const skip = (page - 1) * limit;

    const filter = {
      reviewStatus: "pending",
      expiresAt: { $gt: new Date() },
    };

    if (typeof req.query.intent === "string" && req.query.intent) {
      filter.intent = req.query.intent;
    }

    const [queries, total] = await Promise.all([
      ChatLog.find(filter)
        .select(
          "question normalizedQuestion intent source confidence feedback course semester language createdAt reviewStatus",
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      ChatLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      queries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + queries.length < total,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getFrequentUnansweredQueries = async (req, res) => {
  try {
    const queries = await ChatLog.aggregate([
      {
        $match: {
          reviewStatus: "pending",
          expiresAt: { $gt: new Date() },

          question: {
            $nin: ["[SENSITIVE QUESTION]", "[EMPTY]"],
          },
        },
      },

      {
        $sort: { createdAt: -1 },
      },

      {
        $group: {
          _id: {
            question: "$normalizedQuestion",
            course: "$course",
            semester: "$semester",
          },

          queryId: { $first: "$_id" },
          question: { $first: "$question" },
          intent: { $first: "$intent" },
          course: { $first: "$course" },
          semester: { $first: "$semester" },
          frequency: { $sum: 1 },
          lastAsked: { $max: "$createdAt" },
        },
      },

      {
        $sort: {
          frequency: -1,
          lastAsked: -1,
        },
      },

      {
        $limit: 20,
      },

      {
        $project: {
          _id: 0,
          queryId: 1,
          question: 1,
          intent: 1,
          course: 1,
          semester: 1,
          frequency: 1,
          lastAsked: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      queries,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const convertQueryToFAQ = async (req, res) => {
  try {
    const { id } = req.params;

    const { question, answer, category, tags = [] } = req.body || {};

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid query ID",
      });
    }

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 1500 ||
      typeof answer !== "string" ||
      !answer.trim() ||
      answer.length > 10000
    ) {
      return res.status(400).json({
        success: false,
        error: "Valid question and answer are required",
      });
    }

    const allowedCategories = [
      "Exams",
      "Fees",
      "Admissions",
      "Hostel",
      "Library",
      "General",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: "Invalid FAQ category",
      });
    }

    if (
      !Array.isArray(tags) ||
      tags.length > 20 ||
      tags.some((tag) => typeof tag !== "string" || tag.length > 60)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid FAQ tags",
      });
    }

    const cleanTags = [
      ...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean)),
    ];

    const result = await mongoose.connection.transaction(async (session) => {
      const query = await ChatLog.findOne({
        _id: id,
        reviewStatus: "pending",
        expiresAt: { $gt: new Date() },
      }).session(session);

      if (!query) {
        return {
          status: 404,
          error: "Pending query not found",
        };
      }

      const existingFAQ = await FAQ.findOne({
        question: question.trim(),
      })
        .collation({
          locale: "en",
          strength: 2,
        })
        .session(session);

      if (existingFAQ) {
        return {
          status: 409,
          error: "This FAQ already exists",
        };
      }

      const [faq] = await FAQ.create(
        [
          {
            question: question.trim(),
            answer: answer.trim(),
            category,
            tags: cleanTags,
          },
        ],
        { session },
      );

      query.reviewStatus = "resolved";
      query.resolvedBy = req.admin.id;
      query.resolvedAt = new Date();

      await query.save({ session });

      return {
        status: 201,
        faq,
      };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        error: result.error,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Query converted into FAQ successfully",
      faq: result.faq,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const ignoreQuery = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid query ID",
      });
    }

    const query = await ChatLog.findOneAndUpdate(
      {
        _id: id,
        reviewStatus: "pending",
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          reviewStatus: "ignored",
          resolvedBy: req.admin.id,
          resolvedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select("_id reviewStatus");

    if (!query) {
      return res.status(404).json({
        success: false,
        error: "Pending query not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Query ignored successfully",
      query,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
