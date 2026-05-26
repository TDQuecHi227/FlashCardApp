const analyticsService = require("../services/analyticsService");
const httpStatus = require("http-status").status || require("http-status");
const PDFDocument = require("pdfkit");

exports.getUserAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const analytics = await analyticsService.getUserAnalytics(userId);
    res.status(httpStatus.OK).json(analytics);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
  }
};

exports.getTeacherAnalytics = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const analytics = await analyticsService.getTeacherAnalytics(teacherId);
    res.status(httpStatus.OK).json(analytics);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
  }
};

exports.getAdminAnalytics = async (req, res) => {
  try {
    const analytics = await analyticsService.getAdminAnalytics();
    res.status(httpStatus.OK).json(analytics);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
  }
};

exports.exportPayoutReportPdf = async (req, res) => {
  try {
    const { summary, teachers } = await analyticsService.getPayoutReportData();
    const doc = new PDFDocument({ margin: 30, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=teacher-payout-report.pdf");

    doc.pipe(res);

    // Header
    doc.fontSize(20).text("Flashcard App", { align: "center" });
    doc.fontSize(16).text("Teacher Payout Report", { align: "center" });
    doc.fontSize(10).text(`Generated at: ${new Date().toLocaleString()}`, { align: "center" });
    doc.moveDown();

    // Summary Section
    doc.fontSize(14).text("Summary", { underline: true });
    doc.fontSize(10);
    doc.text(`Total Teachers: ${summary.totalTeachers}`);
    doc.text(`Total Sales: ${summary.totalSales}`);
    doc.text(`Total Gross Revenue: ${summary.totalGrossRevenue.toLocaleString()} VND`);
    doc.text(`Total Platform Fee: ${summary.totalPlatformFee.toLocaleString()} VND`);
    doc.text(`Total Net Payout: ${summary.totalNetPayout.toLocaleString()} VND`);
    doc.moveDown();

    // Table Header
    const tableTop = 250;
    const colPositions = [30, 130, 250, 300, 340, 420, 490];

    doc.fontSize(10).font("Helvetica-Bold");
    doc.text("Teacher", colPositions[0], tableTop);
    doc.text("Email", colPositions[1], tableTop);
    doc.text("Courses", colPositions[2], tableTop);
    doc.text("Sales", colPositions[3], tableTop);
    doc.text("Gross Revenue", colPositions[4], tableTop);
    doc.text("Platform Fee", colPositions[5], tableTop);
    doc.text("Net Payout", colPositions[6], tableTop);

    doc.moveTo(30, tableTop + 15).lineTo(560, tableTop + 15).stroke();

    // Table Body
    let y = tableTop + 25;
    doc.font("Helvetica");
    teachers.forEach((teacher) => {
      if (y > 750) {
        doc.addPage();
        y = 50;
      }
      doc.text(teacher.teacherName, colPositions[0], y, { width: 90, truncate: true });
      doc.text(teacher.teacherEmail, colPositions[1], y, { width: 110, truncate: true });
      doc.text(teacher.coursesCount.toString(), colPositions[2], y);
      doc.text(teacher.salesCount.toString(), colPositions[3], y);
      doc.text(teacher.grossRevenue.toLocaleString(), colPositions[4], y);
      doc.text(teacher.platformFee.toLocaleString(), colPositions[5], y);
      doc.text(teacher.netPayout.toLocaleString(), colPositions[6], y);
      y += 20;
    });

    doc.end();
  } catch (error) {
    console.error("PDF Export Error:", error);
    if (!res.headersSent) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
  }
};

