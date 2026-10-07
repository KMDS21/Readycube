import type { Request, Response } from "express"
import { Project } from "./project.model.js"
import { ApiError } from "../../utils/apiError.js"
import { stripIds } from "../../utils/plain.js"
import type { Project as ProjectContract } from "../../types/contract.js"

export async function getPublicProjects(req: Request, res: Response): Promise<void> {
  const { type } = req.query
  const filter: Record<string, unknown> = { published: true }

  if (typeof type === "string" && type && type !== "All") {
    filter.$or = [{ type }, { status: type }]
  }

  const projects = await Project.find(filter).sort({ order: 1 }).lean()
  res.json(stripIds<ProjectContract[]>(projects))
}

export async function getPublicProject(req: Request, res: Response): Promise<void> {
  const { slug } = req.params
  const project = await Project.findOne({ slug, published: true }).lean()
  if (!project) {
    throw ApiError.notFound(`Project not found: ${slug}`)
  }
  res.json(stripIds<ProjectContract>(project))
}
