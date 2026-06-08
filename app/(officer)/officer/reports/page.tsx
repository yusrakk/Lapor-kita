import OfficerReportsClient from "./OfficerReportsClient";

export default function Page({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  return <OfficerReportsClient searchParams={searchParams} />;
}