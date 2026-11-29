import { getIo } from '../config/socketservice.js'
import ApiLog from '../models/apiLogmodel.js'
import Project from '../models/projectmodel.js'
import userModel from '../models/usermodel.js'
import { Response } from '../utils/responsehandler.js'

// monitor api and save data in db
export const MonitorApi = async (req, res) => {
  // console.log("===== MonitorApi Called =====");
  try {
    const {
      apiKey,
      endpoint,
      method,
      statusCode,
      responseTime,
      ip,
      userAgent,
      timestamp
    } = req.body
    // check project by apiKey
    const project = await Project.findOne({ apiKey })
    if (!project) {
      return Response(res, 404, 'Invalid API key')
    }
    // pause monitoring when project status is inactive
    if (project.status === 'inactive') {
      return Response(res, 200, 'Monitoring is paused', { paused: true })
    }
    // save api log
    const log = await ApiLog.create({
      projectId: project._id,
      endpoint,
      method,
      statusCode,
      responseTime,
      ip,
      userAgent,
      timestamp,
      error: statusCode >= 500
    })
    // console.log('Monitor payload received')
    // increment request count
    await Project.findByIdAndUpdate(project._id, {
      $inc: { requestCount: 1 }
    })
    // socket emit
    const io = getIo()
    const room = `user-${project.userId}`
    // console.log('Room:', room)
    // console.log('Clients in room:', io.sockets.adapter.rooms.get(room))
    // console.log('PROJECT OWNER:', project.userId.toString())
    // console.log('ALL SOCKET ROOMS:', [...io.sockets.adapter.rooms.keys()])
    // console.log(
    //   'TARGET ROOM CLIENTS:',
    //   io.sockets.adapter.rooms.get(room)?.size ?? 0
    // )
    // for live api logs
    io.to(room).emit('new-api-log', {
      projectId: log.projectId,
      endpoint: log.endpoint,
      method: log.method,
      statusCode: log.statusCode,
      responseTime: log.responseTime,
      timestamp: log.timestamp,
      userAgent: log.userAgent,
      ip: log.ip,
      error: log.error
    })
    // console.log('EMITTING new-api-log',log)
    // console.log('Socket rooms:', `user-${project.userId}`)
    // for top end points
    const topEndpoints = await ApiLog.aggregate([
      { $match: { projectId: project._id } },
      {
        $group: {
          _id: '$endpoint',
          count: { $sum: 1 },
          avgLatency: { $avg: '$responseTime' },
          errorCount: {
            $sum: {
              $cond: [{ $gte: ['$statusCode', 500] }, 1, 0]
            }
          }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 4 }
    ])
    io.to(room).emit('top-endpoints-update', {
      projectId: project._id,
      endpoints: topEndpoints.map(e => ({
        endpoint: e._id,
        totalRequests: e.count,
        avgLatency: Math.round(e.avgLatency || 0),
        errorCount: e.errorCount
      }))
    })
    return Response(res, 200, 'Log Captured')
  } catch (error) {
    console.error('failed to monitor api', error)
    return Response(res, 500, 'Internal server error')
  }
}
// find project all api logs
export const FindApiLogs = async (req, res) => {
  try {
    const userId = req.user
    let { page = 1, limit = 30, type, method, projectId, period } = req.query
    page = parseInt(page)
    limit = parseInt(limit)
    const skip = (page - 1) * limit
    // validation
    if (!projectId) {
      return Response(res, 400, 'ProjectId is required')
    }
    // check user exists or not
    const user = await userModel.findById(userId)
    if (!user) {
      return Response(res, 403, 'User not found')
    }
    // check project exists or not
    const project = await Project.findById(projectId)
    if (!project) {
      return Response(res, 404, 'Project not found')
    }
    if (project.userId.toString() !== userId) {
      return Response(
        res,
        403,
        'You are not authorized to View this Project Api Logs'
      )
    }
    // filter
    let filter = { projectId: project._id }
    // error logs
    if (type === 'error') {
      filter.statusCode = { $gte: 500 }
    }
    // slow logs
    else if (type === 'slow') {
      filter.responseTime = { $gte: 1000 }
    }
    // method
    const allowedMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
    if (method && allowedMethods.includes(method.toUpperCase())) {
      filter.method = method.toUpperCase()
    }
    // time filter
    if (period) {
      let startTime
      if (period === '1h') {
        startTime = new Date(Date.now() - 1 * 60 * 60 * 1000)
      } else if (period === '12h') {
        startTime = new Date(Date.now() - 12 * 60 * 60 * 1000)
      } else if (period === '24h') {
        startTime = new Date(Date.now() - 24 * 60 * 60 * 1000)
      } else if (period === '7d') {
        startTime = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      } else if (period === '30d') {
        startTime = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
      if (startTime) {
        filter.timestamp = { $gte: startTime }
      }
    }
    const logs = await ApiLog.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ timestamp: -1 })
    const totalLogs = await ApiLog.countDocuments(filter)
    const totalPages = Math.ceil(totalLogs / limit)
    if (logs.length === 0) {
      return Response(res, 200, 'No Logs found', [])
    }
    return Response(res, 200, 'Logs found', {
      logs,
      pagination: {
        totalLogs,
        totalPages,
        currentPage: page,
        limit
      }
    })
  } catch (error) {
    console.error('failed to get api logs', error)
    return Response(res, 500, 'Internal server error')
  }
}
