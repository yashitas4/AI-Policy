# 17_site_data.R
# Copies the outputs the project website reads into docs/data/, so the site (docs/, served by
# GitHub Pages) always shows the numbers from the latest run. Run after 01-16.
#   Rscript R/17_site_data.R

if (!file.exists("R/01_build_panel.R")) stop("Run from the repository root (the folder that contains R/).")

files <- c("output/numbers.csv", "output/annual_gap.csv", "output/annual_gap_ci.csv",
           "output/age_gap.csv", "output/ipums_education_gap.csv", "output/group_trends_baseline.csv",
           "output/hef_hem_occupations.csv", "data/derived/panel_units.csv")
missing <- files[!file.exists(files)]
if (length(missing)) stop("Missing inputs (run R/00_run_all.R first): ", paste(missing, collapse = ", "))

dir.create("docs/data", recursive = TRUE, showWarnings = FALSE)
ok <- file.copy(files, file.path("docs/data", basename(files)), overwrite = TRUE)
if (!all(ok)) stop("Could not copy: ", paste(files[!ok], collapse = ", "))
cat(sprintf("Copied %d files to docs/data/\n", length(files)))
