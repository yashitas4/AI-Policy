# 18_site_jobs.R
# For the website's "Step into her shoes" simulator: each sample occupation's most important work
# activities from O*NET 30.3, labeled by how exposed each activity is to AI.
#   - Activity importance (IM scale, 1-5) is averaged over the O*NET occupations matched to the unit's
#     2018 Census codes, using the same SOC matching rule as R/15_pew_reconcile.R.
#   - "ai"   = one of the 16 activities Pew Research Center counts as highly exposed to AI
#     "hands"= one of Pew's 9 low-exposure (physical or in-person) activities
#     "mixed"= any other activity
# Writes docs/data/sim_activities.csv (unit, title, activity, importance, exposure), top 6 per unit.
#   Rscript R/18_site_jobs.R

suppressPackageStartupMessages(library(readxl))
if (!file.exists("R/01_build_panel.R")) stop("Run from the repository root (the folder that contains R/).")

hi_ids <- c("4.A.1.a.1", "4.A.2.a.4", "4.A.4.b.3", "4.A.4.a.3", "4.A.4.b.6", "4.A.2.a.3", "4.A.2.b.2", "4.A.3.b.1",
            "4.A.2.b.1", "4.A.3.b.6", "4.A.2.b.4", "4.A.4.a.2", "4.A.4.a.1", "4.A.2.b.3", "4.A.2.b.6", "4.A.2.a.2")
lo_ids <- c("4.A.3.b.4", "4.A.1.b.2", "4.A.3.a.2", "4.A.4.a.5", "4.A.3.a.4", "4.A.3.a.1", "4.A.3.b.5", "4.A.4.a.8", "4.A.3.a.3")

wa <- read.delim("data/raw/onet/Work Activities.txt", quote = "", check.names = FALSE)
wa <- wa[wa[["Scale ID"]] == "IM", c("O*NET-SOC Code", "Element ID", "Element Name", "Data Value")]
names(wa) <- c("onet", "id", "activity", "im")
wa$soc <- substr(wa$onet, 1, 7)
socs <- unique(wa$soc)

s18 <- suppressMessages(read_excel("data/raw/2018-occupation-code-list-and-crosswalk.xlsx",
                                   sheet = "2018 Census Occ Code List", col_names = FALSE, skip = 8))
names(s18) <- c("x", "t18", "c18", "soc18")
s18 <- s18[!is.na(s18$c18) & grepl("^[0-9]{4}$", s18$c18), ]
soc_match <- function(code) {                       # same rule as R/15_pew_reconcile.R
  code <- trimws(code)
  if (code %in% socs) return(code)
  pat <- sub("X+$", "", code); if (pat == code) pat <- sub("0+$", "", code)
  k <- socs[startsWith(socs, pat)]
  if (!length(k)) k <- socs[startsWith(socs, substr(code, 1, 6))]
  k
}

P <- read.csv("data/derived/panel_units.csv")
P <- P[P$in_sample, ]
m <- read.csv("data/derived/unit_members.csv")
m <- m[m$scheme == 2018 & m$unit %in% P$unit, ]
m$soc18 <- s18$soc18[match(sprintf("%04d", as.integer(m$code)), s18$c18)]

out <- do.call(rbind, lapply(P$unit, function(u) {
  codes <- unlist(lapply(m$soc18[m$unit == u & !is.na(m$soc18)], soc_match))
  d <- wa[wa$soc %in% codes, ]
  if (!nrow(d)) return(NULL)
  a <- aggregate(im ~ id + activity, data = d, FUN = mean)
  a <- a[order(-a$im, a$activity), ][1:min(6, nrow(a)), ]
  data.frame(unit = u, title = P$title[P$unit == u], activity = a$activity, importance = round(a$im, 2),
             exposure = ifelse(a$id %in% hi_ids, "ai", ifelse(a$id %in% lo_ids, "hands", "mixed")))
}))

dir.create("docs/data", recursive = TRUE, showWarnings = FALSE)
write.csv(out, "docs/data/sim_activities.csv", row.names = FALSE)
cat(sprintf("Wrote docs/data/sim_activities.csv: %d units, %d rows; %d sample units had no O*NET match.\n",
            length(unique(out$unit)), nrow(out), nrow(P) - length(unique(out$unit))))
