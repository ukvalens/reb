import React, { useState } from "react";
import moment, { Moment } from "moment";
import { AssetRequestInterface } from "../../actions";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import Alert, { AlertType } from "../../components/Alert/Alert";

const AddSchoolToVisitList = (props: {
  assetRequestDetails: AssetRequestInterface;
  onBack: () => void;
  onSubmitData: (date: string) => void;
  loading: boolean;
  success: string;
  error: string;
}) => {
  const [currentMonth, setCurrentMonth] = useState<Moment>(moment());
  const [selectedDate, setSelectedDate] = useState<Moment>(moment());

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center py-2">
        <div>
          <button
            onClick={prevMonth}
            className="px-4 py-2 rounded-md bg-blue-500 text-white"
          >
            Previous
          </button>
        </div>
        <div className="text-xl font-bold">
          {`${currentMonth.format("MMMM YYYY")} - ${currentMonth
            .clone()
            .add(1, "month")
            .format("MMMM YYYY")}`}
        </div>
        <div>
          <button
            onClick={nextMonth}
            className="px-4 py-2 rounded-md bg-blue-500 text-white"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const daysOfWeek = moment.weekdaysShort();
    return (
      <div className="flex py-2">
        {daysOfWeek.map((day, index) => (
          <div className="text-center flex-1" key={index}>
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const currentMonthStart = currentMonth.startOf("month");
    // const currentMonthEnd = currentMonth.endOf("month");
    const nextMonthStart = currentMonth
      .clone()
      .add(1, "month")
      .startOf("month");
    const nextMonthEnd = currentMonth.clone().add(1, "month").endOf("month");

    const startDate = currentMonthStart.startOf("week");
    const endDate = nextMonthEnd.endOf("week");

    const rows = [];
    let days = [];
    let day = startDate.clone();

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day.clone();
        days.push(
          <div
            className={`text-center flex-1 p-2 cursor-pointer ${
              !day.isSame(currentMonthStart, "month") &&
              !day.isSame(nextMonthStart, "month")
                ? "text-gray-400"
                : day.isSame(selectedDate, "day")
                ? "bg-blue-500 text-white rounded-full"
                : "hover:bg-primary-50 rounded-full"
            }`}
            key={day.toString()}
            onClick={() => {
              onDateClick(cloneDay);
              if (
                window.confirm(
                  `Are you sure you want to select this date: ${cloneDay.format(
                    "YYYY-MM-DD HH:mm:ss"
                  )}?`
                ) === true
              ) {
                props.onSubmitData(cloneDay.format("YYYY-MM-DD HH:mm:ss"));
              }
            }}
          >
            <span>{day.format("D")}</span>
          </div>
        );
        day.add(1, "day");
      }
      rows.push(
        <div className="flex" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }

    return <div className="py-2">{rows}</div>;
  };

  const onDateClick = (day: Moment) => {
    setSelectedDate(day);
  };

  const nextMonth = () => {
    setCurrentMonth(currentMonth.clone().add(1, "month"));
  };

  const prevMonth = () => {
    setCurrentMonth(currentMonth.clone().subtract(1, "month"));
  };

  return (
    <div className="w-full p-4 bg-white rounded-lg shadow-md">
      <div className="mb-3 pb-2 border-b border-gray-200">
        <div className="font-bold text-lg">
          {props.assetRequestDetails.school_code} -{" "}
          {props.assetRequestDetails.school_name}
        </div>
        <div className="text-xs">Choose visiting date for selected school</div>
      </div>
      {props.loading === true ? (
        <LoaderComponent />
      ) : (
        <div style={{ height: "360px" }}>
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </div>
      )}
      {props.success !== "" && (
        <div className="py-2">
          <Alert
            alertType={AlertType.SUCCESS}
            title={props.success}
            close={() => props.onBack()}
          />
        </div>
      )}
      {props.error !== "" && (
        <div className="py-2">
          <Alert
            alertType={AlertType.DANGER}
            title={props.error}
            close={() => props.onBack()}
          />
        </div>
      )}
    </div>
  );
};

export default AddSchoolToVisitList;
