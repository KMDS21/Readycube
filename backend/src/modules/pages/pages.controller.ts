import type { Request, Response } from "express"
import { Page } from "./page.model.js"
import { ApiError } from "../../utils/apiError.js"
import { stripIds } from "../../utils/plain.js"
import type { Page as PageContract, Section } from "../../types/contract.js"

export async function getPublicPage(req: Request, res: Response): Promise<void> {
  const { slug } = req.params
  const page = await Page.findOne({ slug, status: "published" }).lean()
  if (!page) {
    throw ApiError.notFound(`Page not found: ${slug}`)
  }

  const plain = stripIds<PageContract>(page)
  const visibleSections = (plain.sections || [])
    .filter((s: Section) => s.visible)
    .sort((a: Section, b: Section) => a.order - b.order)

  res.json({
    ...plain,
    sections: visibleSections,
  })
}
