const ProductQA = require('../models/ProductQA');

// @desc    Get questions and answers for a product
// @route   GET /api/products/:productId/qa
// @access  Public
exports.getProductQA = async (req, res, next) => {
  try {
    const qa = await ProductQA.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: qa.length,
      data: qa,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Post a community question
// @route   POST /api/products/:productId/qa
// @access  Private
exports.askQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: 'Please add a question' });
    }

    const qa = await ProductQA.create({
      product: req.params.productId,
      user: req.user.id,
      userName: req.user.name,
      question,
      answers: [],
    });

    res.status(201).json({
      success: true,
      message: 'Question posted successfully!',
      data: qa,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Answer a community question
// @route   POST /api/products/:productId/qa/:id/answer
// @access  Private
exports.answerQuestion = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Please add answer text' });
    }

    const qa = await ProductQA.findById(req.params.id);
    if (!qa) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Determine if the answer is from staff (admin role)
    const isStaff = req.user.role === 'admin';

    qa.answers.push({
      user: req.user.id,
      userName: req.user.name,
      text,
      isStaff,
      createdAt: new Date(),
    });

    await qa.save();

    res.status(200).json({
      success: true,
      message: 'Answer added successfully!',
      data: qa,
    });
  } catch (err) {
    next(err);
  }
};
