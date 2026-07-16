export const validateForm = (jobData) => {
  const errors = {}

  // Only fields that are actually needed to manage and forecast the
  // project are required. Client contact details and extra notes are
  // useful but optional, so they no longer block submission.

  if (!jobData.jobName) {
    errors.jobName = 'Project name is required'
  }

  if (!jobData.jobLocation) {
    errors.jobLocation = 'Project location is required'
  }

  if (!jobData.jobType) {
    errors.jobType = 'Project type is required'
  }

  if (!jobData.currency) {
    errors.currency = 'Currency is required'
  }

  if (!jobData.contractSum) {
    errors.contractSum = 'Contract sum is required'
  }

  if (!jobData.agreedStartDate) {
    errors.agreedStartDate = 'Agreed start date is required'
  }

  if (!jobData.estimatedFinishDate) {
    errors.estimatedFinishDate = 'Estimated finish date is required'
  } else if (
    new Date(jobData.estimatedFinishDate) <= new Date(jobData.agreedStartDate)
  ) {
    errors.estimatedFinishDate =
      'Estimated finish date must be after the start date'
  }

  // Optional, but validated if the person chooses to fill it in.
  if (jobData.clientEmail && !/^\S+@\S+\.\S+$/.test(jobData.clientEmail)) {
    errors.clientEmail = 'Invalid email format'
  }

  return errors
}
