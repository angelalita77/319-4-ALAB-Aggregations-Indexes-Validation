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
  .post(gradeCTRL.createOne)


// router.route("/class").put(async (res, req) => {
//   let updateObj = {
//     $unset: { class_id: "" },
//   };
//   let grades = await db.collection("grades");
//   let result = await grades.deleteMany({}, updateObj);
//   console.log(result)
//   res.json(result);
// });

//  @route: GET /api/grades/stats
//  @desc: Get Grades and return average
//  @access: Public
router
  .route("/stats")
  .get(async (req, res) => {

    let grades = await db.collection("grades");

    let result = await grades.aggregate([
      {
        $project:
        /**
         * specifications: The fields to
         *   include or exclude.
         */
        {
          _id: 1,
          learner_id: 1,
          class_id: 2,
          avg: {
            $avg: "$scores.score"
          }
        }
      }
    ]).limit(20).toArray();
    console.log(result);
     res.json(result);

  })


//  @route: /api/grades/:id
//  @desc: Get Grades by ID
//  @access: Public
router
  .route("/:id")
  .get(gradeCTRL.getById)
  //  @desc: Patch Add to scores array
  //  @access: Public
  .patch(gradeCTRL.addScoreToArray)
  .put(gradeCTRL.removeFromArray)
  .delete(gradeCTRL.deleteGrade);

//  @route: GET /api/grades/:id/learner
//  @desc: Get Grades by learner ID
//  @access: Public
router
  .route("/:id/learner")
  .get(gradeCTRL.getByLearnerId)
  .delete(gradeCTRL.deleteLearner);

//  @route: GET /api/grades/:id/class
//  @desc: Get Grades by class ID
//  @access: Public
router
  .route("/:id/class")
  .get(gradeCTRL.getByClassId)
  .delete(gradeCTRL.deleteClass);

//  @route: GET /api/grades/:classId/class/:learnerId/learner
//  @desc: Get Grades by class & learner ID
//  @access: Public
router
  .route("/:classId/class/:learnerId/learner")
  .get(gradeCTRL.getByLearnerClass);






  router
  .get("/learner/:id/avg-class", async (req, res) => {
  let collection = await db.collection("grades");

  let result = await collection
    .aggregate([
      {
        $match: { learner_id: Number(req.params.id) },
      },
      {
        $unwind: { path: "$scores" },
      },
      {
        $group: {
          _id: "$class_id",
          quiz: {
            $push: {
              $cond: {
                if: { $eq: ["$scores.type", "quiz"] },
                then: "$scores.score",
                else: "$$REMOVE",
              },
            },
          },
          exam: {
            $push: {
              $cond: {
                if: { $eq: ["$scores.type", "exam"] },
                then: "$scores.score",
                else: "$$REMOVE",
              },
            },
          },
          homework: {
            $push: {
              $cond: {
                if: { $eq: ["$scores.type", "homework"] },
                then: "$scores.score",
                else: "$$REMOVE",
              },
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          class_id: "$_id",
          avg: {
            $sum: [
              { $multiply: [{ $avg: "$exam" }, 0.5] },
              { $multiply: [{ $avg: "$quiz" }, 0.3] },
              { $multiply: [{ $avg: "$homework" }, 0.2] },
            ],
          },
        },
      },
    ])
    .toArray();

  if (!result) res.send("Not found").status(404);
  else res.send(result).status(200);
});

export default router;