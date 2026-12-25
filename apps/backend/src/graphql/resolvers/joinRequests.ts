import { Firestore } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { GraphQLError } from "graphql";
import { JoinRequestRecord, JoinRequestStatus, ProjectRecord } from "../types.js";
import { getUserById } from "./users.js";
import { getProject } from "./projects.js";
import { createNotification } from "./notifications.js";

export type JoinRequestGQL = JoinRequestRecord & {
  user: () => ReturnType<typeof getUserById>;
  project: () => ReturnType<typeof getProject>;
};

function toJoinRequestGQL(
  record: JoinRequestRecord,
  viewerId: string | null,
  db: Firestore
): JoinRequestGQL {
  return {
    ...record,
    user: () => getUserById(record.userId, db),
    project: () => getProject(record.projectId, viewerId, db),
  };
}

export async function requestToJoin(
  projectId: string,
  message: string,
  userId: string,
  db: Firestore
): Promise<JoinRequestGQL> {
  const trimMsg = message.trim();
  if (trimMsg.length < 10 || trimMsg.length > 500) {
    throw new GraphQLError("Message must be 10–500 characters", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const projectDoc = await db.collection("projects").doc(projectId).get();
  if (!projectDoc.exists) {
    throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
  }
  const projectData = projectDoc.data() as Omit<ProjectRecord, "id">;
  if (projectData.builderId === userId) {
    throw new GraphQLError("Cannot request to join your own project", { extensions: { code: "BAD_USER_INPUT" } });
  }
  if (projectData.collaboratorIds.includes(userId)) {
    throw new GraphQLError("Already a collaborator on this project", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const requestId = `${projectId}_${userId}`;
  const existingDoc = await db.collection("joinRequests").doc(requestId).get();
  if (existingDoc.exists && existingDoc.data()?.status === "PENDING") {
    throw new GraphQLError("You already have a pending request for this project", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const now = new Date().toISOString();
  const record: JoinRequestRecord = {
    id: requestId,
    projectId,
    userId,
    message: trimMsg,
    status: "PENDING",
    createdAt: now,
    resolvedAt: null,
  };

  await db.collection("joinRequests").doc(requestId).set(record);

  inBackground(createNotification({
    userId: projectData.builderId,
    type: "JOIN_REQUEST",
    title: "Someone wants to join your project",
    body: trimMsg.slice(0, 120),
    link: `/projects/${projectId}`,
  }, db));

  return toJoinRequestGQL(record, userId, db);
}

export async function respondToJoinRequest(
  requestId: string,
  accept: boolean,
  responderId: string,
  db: Firestore
): Promise<JoinRequestGQL> {
  let updated: JoinRequestRecord | null = null;

  await db.runTransaction(async (tx) => {
    const requestRef = db.collection("joinRequests").doc(requestId);
    const requestDoc = await tx.get(requestRef);
    if (!requestDoc.exists) {
      throw new GraphQLError("Join request not found", { extensions: { code: "NOT_FOUND" } });
    }

    const reqData: JoinRequestRecord = { id: requestId, ...(requestDoc.data() as Omit<JoinRequestRecord, "id">) };
    if (reqData.status !== "PENDING") {
      throw new GraphQLError("This request has already been resolved", { extensions: { code: "BAD_USER_INPUT" } });
    }

    const projectRef = db.collection("projects").doc(reqData.projectId);
    const projectDoc = await tx.get(projectRef);
    if (!projectDoc.exists) {
      throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
    }
    const projectData = projectDoc.data() as Omit<ProjectRecord, "id">;
    if (projectData.builderId !== responderId) {
      throw new GraphQLError("Only the project builder can respond to join requests", { extensions: { code: "FORBIDDEN" } });
    }

    const now = new Date().toISOString();
    const status: JoinRequestStatus = accept ? "ACCEPTED" : "REJECTED";
    tx.update(requestRef, { status, resolvedAt: now });
    if (accept) {
      tx.update(projectRef, {
        collaboratorIds: [...projectData.collaboratorIds, reqData.userId],
        updatedAt: now,
      });
    }
    updated = { ...reqData, status, resolvedAt: now };
  });

  const u = updated!;
  inBackground(createNotification({
    userId: u.userId,
    type: accept ? "JOIN_ACCEPTED" : "JOIN_REJECTED",
    title: accept ? "Your join request was accepted!" : "Your join request was declined",
    body: accept ? "You are now a collaborator on the project." : "The builder has reviewed your request.",
    link: `/projects/${u.projectId}`,
  }, db));

  return toJoinRequestGQL(u, responderId, db);
}

export async function listMyJoinRequests(
  userId: string,
  status: JoinRequestStatus | undefined,
  db: Firestore
): Promise<JoinRequestGQL[]> {
  let query: FirebaseFirestore.Query = db.collection("joinRequests").where("userId", "==", userId);
  if (status) query = query.where("status", "==", status);
  query = query.orderBy("createdAt", "desc");
  const snap = await query.get();
  return snap.docs.map((d) => {
    const data: JoinRequestRecord = { id: d.id, ...(d.data() as Omit<JoinRequestRecord, "id">) };
    return toJoinRequestGQL(data, userId, db);
  });
}
