import express from 'express';
import db from '../db/conn.mjs';

const router = express.Router();

router.route('/')
//  @route: GET /api/grades
//  @desc: Get All Grades
//  @access: Public
.get(async (req, res)=>{
    // 1.   Choose Collection
    let grades = await db.collection('grades');

    // 2.   Perform an action
    let result = await grades.find({}).limit(10).toArray();

    // 3.   Return results
    res.json(result);
})

export default router;