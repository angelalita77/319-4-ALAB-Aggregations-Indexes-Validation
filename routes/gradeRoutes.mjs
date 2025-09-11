import express from "express";
import gradeCTRL from "../controllers/gradeControllers.mjs";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";

const router = express.Router();

router
  .route("/")
  //  @route: GET /api/grades
  //  @desc: Get All Grades
  //  @access: Public
  .get(gradeCTRL.getAll)
  //  @route: POST /api/grades
  //  @desc: Create New Grade Entry
  //  @access: Public
  .post(gradeCTRL.createOne);

//  @route: /api/grades/:id
//  @desc: Get Grades by ID
//  @access: Public
router
  .route("/:id")
  .get(gradeCTRL.getById)
  //  @desc: Patch Add to scores array
  //  @access: Public
  .patch(async (req, res) => {
    let query = {
      _id: new ObjectId(req.params.id),
    };

    let updateObj = {
      $push: { scores: req.body },
    };

    // Choose collection
    let grades = await db.collection("grades");

    // Perform Action
    let result = await grades.updateOne(query, updateObj);

    // Return Results
    res.json(result);
  })
  .delete(async (req, res) => {
    let query = {
      _id: new ObjectId(req.params.id),
    };

    // Choose collection
    let grades = await db.collection("grades");

    let result = await grades.deleteOne(query);

    res.json(result);
  });

//  @route: GET /api/grades/:id/learner
//  @desc: Get Grades by learner ID
//  @access: Public
router.route("/:id/learner").get(gradeCTRL.getByLearnerId);

//  @route: GET /api/grades/:id/class
//  @desc: Get Grades by class ID
//  @access: Public
router.route("/:id/class").get(gradeCTRL.getByClassId);

//  @route: GET /api/grades/:classId/class/:learnerId/learner
//  @desc: Get Grades by class & learner ID
//  @access: Public
router
  .route("/:classId/class/:learnerId/learner")
  .get(gradeCTRL.getByLearnerClass);

export default router;
