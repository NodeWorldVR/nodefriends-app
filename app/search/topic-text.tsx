import { Fragment } from "react";
import { Link } from "react-router";
import { searchHref } from "./search";
import { topicTokens } from "./topics";

export function TopicText({ body }: { body: string }) {
  let start = 0;
  const parts = Array.from(topicTokens(body), ({ label, index }) => {
    const before = body.slice(start, index);
    start = index + label.length;
    return <Fragment key={index}>{before}<Link className="publication-topic" to={searchHref(label, "publications")}>{label}</Link></Fragment>;
  });
  return <>{parts}{body.slice(start)}</>;
}
